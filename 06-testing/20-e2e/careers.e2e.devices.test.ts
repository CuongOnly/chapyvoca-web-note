// @purpose Spec add-careers đầu-cuối trên bản build thật: Góc học tập có thẻ "Học theo nghề nghiệp" → lưới nghề (cả 12 nghề đều có bài — add-career-content) → nghề Bán hàng → bài mẫu: từ vựng, hội thoại A/B, luyện tập chọn nghĩa tới kết quả có XP; bố cục 360 không tràn; menu đầu trang không đổi
// @standards rule 6, MOB-01..05, ADR-0015
import { chromium, type Browser } from "@playwright/test";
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

describe("Chinese for careers", () => {
  it("learn corner → careers → sales lesson: vocab, dialogue, quiz with XP", async () => {
    const p = await browser.newPage({ viewport: { width: 1280, height: 860 }, reducedMotion: "reduce" });
    await p.goto(`${site.url}/hoc`);
    await p.locator(".ln-corner--career").click();
    await p.getByTestId("career-list").waitFor();
    expect(await p.getByTestId("career-list").textContent()).not.toContain("Đang soạn"); // add-career-content: cả 12 nghề đều có bài
    await p.locator('a[href="/nghe-nghiep/ban-hang"]').click();
    await p.locator('a[href="/nghe-nghiep/ban-hang/chao-don-khach"]').click();
    await p.getByTestId("career-vocab").waitFor({ timeout: 10_000 });
    await p.getByTestId("career-tab-dialogue").click();
    expect(await p.locator(".cr-line").count()).toBe(8);
    await p.getByTestId("career-tab-quiz").click();
    for (let i = 0; i < 8; i += 1) { await p.getByTestId("career-right").click(); await p.getByTestId("career-next").click(); }
    expect(await p.getByTestId("career-quiz-done").textContent()).toContain("+40 XP");
    expect(await p.locator(".sh-nav a, .sh-nav button").count()).toBeGreaterThan(0);
    await p.close();
  });

  it("a built lesson shows its authored A/B dialogue and 30 phrases with 'Xem thêm'; one without a dialogue has no dialogue tab; fits a 360 px phone", async () => {
    const p = await browser.newPage({ viewport: { width: 360, height: 780 }, isMobile: true, hasTouch: true, reducedMotion: "reduce" });
    await p.goto(`${site.url}/nghe-nghiep/ke-toan/thanh-toan-cong-no`);
    await p.getByTestId("career-vocab").waitFor({ timeout: 10_000 });
    expect(await p.getByTestId("career-tab-dialogue").count()).toBe(0); // bài chưa có hội thoại → không có tab trống
    await p.goto(`${site.url}/nghe-nghiep/ke-toan/hoa-don-thue`);
    await p.getByTestId("career-vocab").waitFor({ timeout: 10_000 });
    await p.getByTestId("career-tab-dialogue").click(); // hội thoại A/B viết tay (enrich-career-lessons), gắn ngay khi dựng
    expect(await p.locator(".cr-line").count()).toBe(6);
    await p.getByTestId("career-tab-phrases").click();
    expect(await p.locator("[data-testid=career-phrases] > li").count()).toBe(30);
    await p.getByTestId("career-phrases-more").click();
    expect(await p.locator("[data-testid=career-phrases] > li").count()).toBe(60);
    expect(await layoutProblems(p)).toEqual([]);
    await p.close();
  });

  it("Situations tab: easy → hard workplace drills, hover a word for pinyin, all six right gives +30 XP; fits a 360 px phone", async () => {
    const p = await browser.newPage({ viewport: { width: 1280, height: 860 }, reducedMotion: "reduce" });
    await p.goto(`${site.url}/nghe-nghiep/ban-hang/chao-don-khach`);
    await p.getByTestId("career-vocab").waitFor({ timeout: 10_000 });
    await p.getByTestId("career-tab-drill").click();
    await p.getByTestId("career-drill").waitFor();
    expect(await p.locator(".cr-drill__lv").first().textContent()).toBe("Dễ"); // bắt đầu từ câu dễ
    await p.locator(".cr-drill__q .gl-w").first().hover(); // rê chuột vào một từ của câu khách nói
    await expect.poll(async () => p.locator(".gl-tip").first().textContent(), { timeout: 10_000 }).toMatch(/[āáǎàēéěèīíǐìōóǒòūúǔù]/u); // bong bóng có pinyin
    for (let i = 0; i < 6; i += 1) {
      await p.getByTestId("career-drill-right").click();
      await p.getByTestId("career-drill-feedback").waitFor();
      await p.getByTestId("career-drill-next").click();
    }
    expect(await p.getByTestId("career-drill-done").textContent()).toContain("+30 XP");
    await p.close();
    const phone = await browser.newPage({ viewport: { width: 360, height: 780 }, isMobile: true, hasTouch: true, reducedMotion: "reduce" });
    await phone.goto(`${site.url}/nghe-nghiep/ke-toan/hoa-don-thue`);
    await phone.getByTestId("career-tab-drill").click();
    await phone.getByTestId("career-drill-option").first().click(); // chọn sai → hiện câu chuẩn + giải thích
    await phone.getByTestId("career-drill-feedback").waitFor();
    expect(await layoutProblems(phone)).toEqual([]);
    await phone.close();
  }, 60_000);

  it("career pages fit a 360 px phone", async () => {
    const p = await browser.newPage({ viewport: { width: 360, height: 780 }, isMobile: true, hasTouch: true });
    await p.goto(`${site.url}/nghe-nghiep`);
    await p.getByTestId("career-list").waitFor();
    expect(await layoutProblems(p)).toEqual([]);
    await p.goto(`${site.url}/nghe-nghiep/ban-hang/chao-don-khach`);
    await p.getByTestId("career-vocab").waitFor({ timeout: 10_000 });
    expect(await layoutProblems(p)).toEqual([]);
    await p.close();
  });
});
