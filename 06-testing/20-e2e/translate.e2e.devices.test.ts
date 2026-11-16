// @purpose Spec zh-practice (add-practice-translate) đầu-cuối trên bản build thật: /luyen-dich — tắt giờ trong Cài đặt (áp ngay), phiên đầu là câu 1–10 sắp ngắn → dài, Luyện tiếp → câu 11–20 (add-practice-progression), Gõ phím: trả lời sai → đáp án có chữ Hán + pinyin + so từng chữ, câu quay lại với nhãn "lần 1/2", "lần 2/2", gõ đúng → hết phiên, tổng kết có XP; Ghép từ: độ khó "từng chữ" → mỗi thẻ một chữ, ghép xong hiện đáp án; đổi cách trả lời giữa chừng không mất câu; 360 px không tràn, chạm ≥ 48 px.
// @standards UX-01, MOB-01..05, rule 6, rule 8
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

const open = async (path: string, width = 1280, height = 800): Promise<Page> => {
  const page = await browser.newPage({ locale: "vi-VN", viewport: { width, height }, reducedMotion: "reduce", isMobile: width < 768, hasTouch: width < 768 });
  await page.goto(`${site.url}${path}`);
  await page.getByTestId("translate-card").waitFor();
  return page;
};

/** Mở Cài đặt, bấm các lựa chọn theo chữ, đóng. */
async function setOptions(page: Page, labels: readonly string[]): Promise<void> {
  await page.getByTestId("open-settings").click();
  const dlg = page.getByTestId("practice-settings");
  for (const l of labels) await dlg.getByRole("button", { name: l, exact: true }).click();
  await dlg.getByRole("button", { name: "Đóng" }).click();
}

describe("translation practice", () => {
  it("typing: wrong answers reveal Chinese + pinyin, come back 1/2 and 2/2, then the session ends with XP", async () => {
    const page = await open("/luyen-dich");
    await setOptions(page, ["Tắt"]);
    expect(await page.getByTestId("timer").count()).toBe(0);
    expect(await page.getByTestId("practice-range").textContent()).toContain("Câu 1–10 /");
    const known = new Map<string, string>();
    const firstSeen: string[] = [];
    const tags = new Set<string>();
    for (let guard = 0; guard < 40; guard += 1) {
      if (await page.getByTestId("practice-done").count()) break;
      const vi = (await page.getByTestId("prompt-vi").textContent()) ?? "";
      const tag = page.getByTestId("repeat-tag");
      if (await tag.count()) tags.add((await tag.textContent()) ?? "");
      await page.getByTestId("type-input").fill(known.get(vi) ?? "错");
      await page.getByTestId("type-check").click();
      await page.getByTestId("reveal").waitFor();
      const zh = (await page.getByTestId("answer-zh").textContent()) ?? "";
      expect(zh.length).toBeGreaterThan(0);
      expect(((await page.getByTestId("answer-pinyin").textContent()) ?? "").length).toBeGreaterThan(0);
      if (!known.has(vi)) {
        expect(await page.getByTestId("type-diff").locator(".pr-ch.is-miss").count()).toBeGreaterThan(0);
        firstSeen.push(zh);
      }
      known.set(vi, zh);
      await page.getByTestId("next").click();
    }
    await page.getByTestId("practice-done").waitFor();
    expect([...tags].some((x) => x.includes("lần 1/2"))).toBe(true);
    expect([...tags].some((x) => x.includes("lần 2/2"))).toBe(true);
    expect(await page.getByTestId("practice-done").textContent()).toMatch(/\d+ XP/);
    const han = (z: string) => (z.match(/[\u3400-\u9fff]/gu) ?? []).length;
    expect(firstSeen.map(han)).toEqual([...firstSeen.map(han)].sort((a, b) => a - b)); // dễ → khó: không câu nào ngắn hơn câu trước
    await page.getByTestId("practice-again").click();
    await page.getByTestId("translate-card").waitFor();
    expect(await page.getByTestId("practice-range").textContent()).toContain("Câu 11–20 /"); // tiếp từ chỗ đã dừng
    await page.close();
  }, 120_000);

  it("tiles: single-character tiles rebuild a sentence; switching mode keeps the sentence", async () => {
    const page = await open("/luyen-dich");
    await setOptions(page, ["Tắt", "Từng chữ Hán"]);
    const vi = await page.getByTestId("prompt-vi").textContent();
    await page.getByRole("button", { name: "🧩 Ghép từ" }).click();
    expect(await page.getByTestId("prompt-vi").textContent()).toBe(vi);
    const tiles = page.getByTestId("tile");
    const n = await tiles.count();
    expect(n).toBeGreaterThan(0);
    for (const text of await tiles.allTextContents()) expect(Array.from(text)).toHaveLength(1);
    for (let i = 0; i < n; i += 1) await tiles.nth(i).click();
    await page.getByTestId("tiles-check").click();
    await page.getByTestId("reveal").waitFor();
    await page.close();
  });

  it("fits a 360 px phone with 48 px targets", async () => {
    const page = await open("/luyen-dich", 360, 740);
    expect(await layoutProblems(page)).toEqual([]);
    await page.close();
  });
});
