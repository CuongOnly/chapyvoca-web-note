// @purpose Spec add-picture-match trên bản build thật: giáo viên "Soạn câu hỏi" loại Ghép ảnh – từ (2 ảnh PNG tải từ máy — lưu nguyên tệp, xem trước), lưu → chọn trò Ghép ảnh – từ → ảnh gốc hiện (URL blob:), kéo từ sai → lắc + "thử ảnh khác", kéo đúng → từ nằm dưới ảnh, xong bàn → tổ +10; chạm từ rồi chạm ảnh cũng được; ảnh lớn giữ nguyên kích thước điểm ảnh; 360 px không tràn.
// @standards UX-01, rule 6, MOB-01, ADR-0020
import { deflateSync } from "node:zlib";
import { chromium, type Browser, type Page } from "@playwright/test";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { layoutProblems } from "../50-devices/viewports";
import { serveDist, type DistServer } from "../50-devices/serve-dist";

let browser: Browser;
let server: DistServer;

beforeAll(async () => {
  server = await serveDist();
  browser = await chromium.launch();
}, 60_000);

afterAll(async () => {
  await browser.close();
  await server.close();
});

/** CRC32 cho khối PNG. */
function crc32(buf: Buffer): number {
  let c = ~0;
  for (const b of buf) { c ^= b; for (let k = 0; k < 8; k += 1) c = (c >>> 1) ^ (0xedb88320 & -(c & 1)); }
  return ~c >>> 0;
}

/** PNG một màu kích thước w×h (để kiểm "giữ nguyên độ phân giải"). */
function png(w: number, h: number, rgb: readonly [number, number, number]): Buffer {
  const chunk = (type: string, data: Buffer): Buffer => {
    const len = Buffer.alloc(4); len.writeUInt32BE(data.length);
    const td = Buffer.concat([Buffer.from(type, "ascii"), data]);
    const crc = Buffer.alloc(4); crc.writeUInt32BE(crc32(td));
    return Buffer.concat([len, td, crc]);
  };
  const ihdr = Buffer.alloc(13); ihdr.writeUInt32BE(w, 0); ihdr.writeUInt32BE(h, 4); ihdr.writeUInt8(8, 8); ihdr.writeUInt8(2, 9);
  const row = Buffer.concat([Buffer.from([0]), Buffer.from(Array.from({ length: w }, () => [...rgb]).flat())]);
  const raw = Buffer.concat(Array.from({ length: h }, () => row));
  return Buffer.concat([Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]), chunk("IHDR", ihdr), chunk("IDAT", deflateSync(raw)), chunk("IEND", Buffer.alloc(0))]);
}

/** Lớp 2 tổ + soạn một câu Ghép ảnh – từ (chạy / bơi). */
async function classWithPictureQuestion(page: Page): Promise<void> {
  await page.goto(`${server.url}/lop-hoc`);
  await page.getByTestId("classroom-ready").waitFor();
  await page.getByTestId("roster-new").click();
  await page.getByTestId("roster-name").fill("Lớp 3A");
  await page.getByTestId("roster-names").fill("Hà An\nLý Bình\nTô Chi\nVũ Dương");
  await page.getByTestId("roster-teams").selectOption("2");
  await page.getByTestId("roster-save").click();
  await page.getByTestId("roster-count").waitFor();
  await page.getByTestId("qb-write").click();
  await page.getByTestId("qe-kind-picture").click();
  await page.getByTestId("qe-prompt").fill("Ghép từ tiếng Anh\nvới hành động trong ảnh");
  const rows = [{ name: "run.png", buf: png(1600, 1200, [230, 80, 40]), caption: "Bé đang chạy", word: "run" }, { name: "swim.png", buf: png(64, 48, [40, 120, 230]), caption: "Bé đang bơi", word: "swim" }];
  for (const [i, r] of rows.entries()) {
    await page.getByTestId(`qe-image-${String(i)}`).setInputFiles({ name: r.name, mimeType: "image/png", buffer: r.buf });
    await page.getByTestId(`qe-pic-${String(i)}`).locator("img.qe-thumb").waitFor();
    await page.getByTestId(`qe-caption-${String(i)}`).fill(r.caption);
    await page.getByTestId(`qe-word-${String(i)}`).fill(r.word);
  }
  await page.getByTestId("qe-save").click();
  await page.getByTestId("qe-form").waitFor({ state: "detached" });
  await expect.poll(async () => page.getByTestId("qb-count").textContent()).toContain("1");
}

/** Kéo thẻ từ `word` lên ảnh có chú thích `caption`. */
async function drag(page: Page, word: string, caption: string): Promise<void> {
  await page.getByTestId("stage-area").scrollIntoViewIfNeeded(); // vùng game ở trên bảng thiết lập (trình chiếu thật: toàn màn hình)
  const from = await page.locator(".pm-tray .pm-word", { hasText: word }).boundingBox();
  const to = await page.locator(".pm-pic", { has: page.locator(`img[alt="${caption}"]`) }).boundingBox();
  if (!from || !to) throw new Error("no box");
  await page.mouse.move(from.x + from.width / 2, from.y + from.height / 2);
  await page.mouse.down();
  await page.mouse.move(to.x + to.width / 2, to.y + to.height / 3, { steps: 8 });
  await page.mouse.up();
}

describe("Ghép ảnh – từ", () => {
  it("authors a picture question, shows the original images and scores a full board", async () => {
    const context = await browser.newContext({ reducedMotion: "reduce", viewport: { width: 1280, height: 860 } });
    const page = await context.newPage();
    await classWithPictureQuestion(page);
    await page.getByTestId("pick-picture-match").click();
    const big = page.locator('.pm-pic img[alt="Bé đang chạy"]');
    await big.waitFor({ timeout: 10_000 });
    expect(await big.getAttribute("src")).toMatch(/^blob:/u);
    expect(await big.evaluate((img: HTMLImageElement) => [img.naturalWidth, img.naturalHeight])).toEqual([1600, 1200]); // ảnh gốc, không thu nhỏ
    expect(await big.evaluate((img) => getComputedStyle(img).objectFit)).toBe("contain"); // thu vừa khung, không méo / không cắt
    await drag(page, "run", "Bé đang bơi");
    await expect.poll(async () => page.locator(".pm-status").textContent()).toMatch(/thử ảnh khác/u);
    await drag(page, "run", "Bé đang chạy");
    await expect.poll(async () => page.locator(".pm-pic", { has: page.locator('img[alt="Bé đang chạy"]') }).locator(".pm-slot .pm-word").textContent()).toContain("run");
    await page.locator(".pm-tray .pm-word", { hasText: "swim" }).click(); // chạm từ rồi chạm ảnh
    expect(await page.getByTestId("pick-picture-match").textContent()).toContain("Ghép ảnh – từ"); // tên trò trong menu đã dịch
    await page.locator(".pm-pic", { has: page.locator('img[alt="Bé đang bơi"]') }).click();
    await expect.poll(async () => (await page.locator("[data-testid=scoreboard] .lr-score__num").allTextContents()).map(Number).reduce((a, b) => a + b, 0)).toBe(10);
    expect(await page.locator(".pm-status").textContent()).toMatch(/Hoàn thành/u);
    await context.close();
  }, 60_000);

  it("fits a 360 px phone", async () => {
    const context = await browser.newContext({ reducedMotion: "reduce", viewport: { width: 360, height: 780 }, isMobile: true, hasTouch: true });
    const page = await context.newPage();
    await classWithPictureQuestion(page);
    await page.getByTestId("pick-picture-match").click();
    await page.locator(".pm-pic img").first().waitFor({ timeout: 10_000 });
    expect(await layoutProblems(page)).toEqual([]);
    await context.close();
  }, 60_000);
});
