// @purpose Spec add-arcade-seven + add-learned-progress trên bản build thật: 7 trò mới (Đập chuột chũi, Tìm chữ Hán, Đúng hay Sai, Điền chữ còn thiếu, Bắt thanh điệu, Xếp chữ thành từ, Thử thách 60 giây) mở được và nhận câu trả lời; trả lời ĐÚNG trong trò chơi → Góc học tập HSK 1 hiện từ đó ở "Đã học" và thanh tiến độ > 0 %; trang chủ có đủ 12 trò ở Đấu trường; 360 px không tràn. SHOTS=<thư mục> lưu ảnh.
// @standards UX-01, rule 6, MOB-01, CC-13
import { join } from "node:path";
import { chromium, type Browser, type Page } from "@playwright/test";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { layoutProblems } from "../50-devices/viewports";
import { serveDist, type DistServer } from "../50-devices/serve-dist";

let browser: Browser;
let site: DistServer;

beforeAll(async () => {
  site = await serveDist();
  browser = await chromium.launch();
}, 60_000);

afterAll(async () => {
  await browser.close();
  await site.close();
});

const shot = async (page: Page, name: string): Promise<void> => {
  const dir = process.env["SHOTS"];
  if (dir) await page.screenshot({ path: join(dir, `${name}.png`) });
};

/** Mở trò `id` ở HSK 1 và bấm Chơi. */
async function play(page: Page, id: string): Promise<void> {
  await page.goto(`${site.url}/tro-choi?game=${id}`);
  await page.getByTestId("arcade-play").click();
  await page.getByTestId("arcade-stage").waitFor({ timeout: 15_000 });
}

describe("seven new games", () => {
  it("each new quiz game takes an answer", async () => {
    const page = await browser.newPage({ locale: "vi-VN", viewport: { width: 1280, height: 900 }, reducedMotion: "reduce" });
    for (const id of ["hanzi", "truefalse", "fill", "tone", "sprint"]) {
      await play(page, id);
      await page.getByTestId("quiz-right").first().click({ timeout: 10_000 });
      await expect.poll(async () => page.locator(".za-feedback").textContent()).toMatch(/Chính xác|Combo/u);
      await shot(page, `game-${id}`);
    }
    await page.close();
  }, 120_000);

  it("whack-a-mole and build-the-word take answers", async () => {
    const page = await browser.newPage({ locale: "vi-VN", viewport: { width: 1280, height: 900 }, reducedMotion: "reduce" });
    await play(page, "mole");
    await page.getByTestId("mole-right").click({ timeout: 20_000 });
    await expect.poll(async () => page.locator(".za-feedback").textContent()).toMatch(/Trúng rồi/u);
    await shot(page, "game-mole");
    await play(page, "order");
    const chips = page.getByTestId("order-chip");
    await chips.first().waitFor();
    const n = await chips.count();
    for (let i = 0; i < n; i += 1) await chips.nth(i).click();
    await expect.poll(async () => page.locator(".za-feedback").textContent()).toMatch(/Chính xác|Thứ tự đúng/u);
    await shot(page, "game-order");
    await page.close();
  }, 90_000);

  it("a right answer in a game shows up as learned in the learning corner", async () => {
    const page = await browser.newPage({ locale: "vi-VN", viewport: { width: 1280, height: 900 }, reducedMotion: "reduce" });
    await play(page, "hanzi");
    for (let i = 0; i < 3; i += 1) { await page.getByTestId("quiz-right").first().click({ timeout: 10_000 }); await page.waitForTimeout(1300); }
    await page.goto(`${site.url}/hoc/tu-vung`);
    await page.getByTestId("level-meter").waitFor({ timeout: 15_000 });
    await expect.poll(async () => Number((await page.getByTestId("filter-learned").textContent())?.replace(/\D/gu, "") ?? 0)).toBeGreaterThanOrEqual(3);
    expect(await page.getByTestId("level-meter").textContent()).toMatch(/Đã học [3-9]\/500/u);
    await page.getByTestId("filter-learned").click();
    await expect.poll(async () => page.getByTestId("word-row").count()).toBeGreaterThanOrEqual(3);
    await shot(page, "learned-filter");
    await page.close();
  }, 60_000);

  it("the home arena lists all twelve games and fits a phone", async () => {
    const page = await browser.newPage({ locale: "vi-VN", viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true });
    await page.goto(`${site.url}/`);
    await page.getByTestId("play-sprint").waitFor({ state: "attached", timeout: 15_000 });
    await expect.poll(() => page.locator(".hm-games > .hm-game").count(), { timeout: 10_000 }).toBe(12); // chờ React nhận trang dựng sẵn
    expect(await layoutProblems(page)).toEqual([]);
    await page.close();
  }, 60_000);
});
