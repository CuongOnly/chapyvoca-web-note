// @purpose CMS Nội dung HSK đầu-cuối trên bản build thật (gói tĩnh thật + bản sửa giả lập đúng hợp đồng /api/public/zh-pack-edits): quản trị sửa nghĩa + ví dụ một từ có sẵn, thêm một từ mới có ví dụ, xoá một từ → học viên thấy đúng nghĩa mới, mở từ thấy đúng ví dụ quản trị nhập, từ mới có ví dụ, từ bị xoá không còn
// @standards ADR-0015, SEC-24
import { chromium, type Browser, type Page } from "@playwright/test";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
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

const EDITED_EX = ["• 我爱妈妈。", "• Wǒ ài māma.", "• Tôi yêu mẹ (ví dụ quản trị)."].join("\n");
const ADDED_EX = ["• 这是测验。", "• Zhè shì cèyàn.", "• Đây là bài kiểm tra (từ mới)."].join("\n");
const base = { pinyin: "", hanViet: "", wordType: "Danh từ", lesson: "Bài 1" };

/** Bản sửa của gói HSK 1 (các gói khác: chưa sửa). */
async function fakeEdits(page: Page): Promise<void> {
  await page.route("**/api/public/zh-pack-edits/**", (r) => {
    const key = decodeURIComponent(r.request().url().split("/").pop() ?? "");
    const edits = key !== "vocab:tu_vung_mau:1" ? [] : [
      { itemId: 1, op: "upsert", payload: { ...base, zh: "爱", pinyin: "ài", hanViet: "Ái", meaning: "Yêu thương (đã sửa)", wordType: "Động từ", examples: EDITED_EX, usage: "Cách dùng do quản trị viết." } },
      { itemId: 2, op: "delete", payload: {} },
      { itemId: 1_000_005, op: "upsert", payload: { ...base, zh: "测验", pinyin: "cèyàn", hanViet: "Trắc nghiệm", meaning: "Bài kiểm tra (từ mới)", examples: ADDED_EX, usage: "" } },
    ];
    return r.fulfill({ json: { packKey: key, version: "t1", edits } });
  });
}

/** Mở một từ trong Góc từ vựng HSK 1 bằng ô tìm kiếm, trả thẻ từ. */
async function openWord(page: Page, query: string, zh: string): Promise<string> {
  await page.getByTestId("learn-search").fill(query);
  await expect.poll(async () => page.locator(".ln-word__zh").allTextContents(), { timeout: 10_000 }).toContain(zh);
  await page.locator(".ln-word", { hasText: zh }).getByTestId("word-row").first().click();
  const card = page.getByTestId("word-card");
  await card.locator(".ln-ex").first().waitFor({ timeout: 10_000 });
  return (await card.textContent()) ?? "";
}

describe("Admin HSK edits reach learners exactly", () => {
  it("edited word shows the new meaning and the admin's example; the added word has its example; the deleted word is gone", async () => {
    const page = await browser.newPage({ locale: "vi-VN", viewport: { width: 1280, height: 860 }, reducedMotion: "reduce" });
    await fakeEdits(page);
    await page.goto(`${site.url}/hoc/tu-vung`);
    await page.getByTestId("word-row").first().waitFor({ timeout: 15_000 });
    const edited = await openWord(page, "ai", "爱");
    expect(edited).toContain("Yêu thương (đã sửa)");
    expect(edited).toContain("Tôi yêu mẹ (ví dụ quản trị).");
    await page.keyboard.press("Escape");
    const added = await openWord(page, "ceyan", "测验");
    expect(added).toContain("Đây là bài kiểm tra (từ mới).");
    await page.keyboard.press("Escape");
    await page.getByTestId("learn-search").fill("aihao");
    await page.waitForTimeout(800);
    expect(await page.locator(".ln-word__zh").allTextContents()).not.toContain("爱好"); // từ #2 đã bị quản trị xoá
    await page.close();
  }, 60_000);
});
