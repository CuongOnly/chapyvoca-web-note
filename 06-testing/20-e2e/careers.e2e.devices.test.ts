// @purpose Spec add-careers đầu-cuối trên bản build thật: Góc học tập có thẻ "Học theo nghề nghiệp" → lưới nghề (nghề chưa có bài ghi "Đang soạn") → nghề Bán hàng → bài mẫu: từ vựng, hội thoại A/B, luyện tập chọn nghĩa tới kết quả có XP; bố cục 360 không tràn; menu đầu trang không đổi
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
    expect(await p.getByTestId("career-list").textContent()).toContain("Đang soạn");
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
