// @purpose Spec delight (add-delight-effects) đầu-cuối trên bản build thật: Chapy xuất hiện sau khi trang rảnh, chạm 1 → nói, 2 → cáu, 3 → khóc, 4 → ngủ ở tổ; nút ẩn gỡ Chapy; giảm chuyển động → Chapy nằm yên ở tổ, không có con trỏ động; máy có chuột → chấm con trỏ, rê thẻ học → chế độ "card"; 360 px không tràn; HIỆU NĂNG (CDP): bật hiệu ứng tăng JS heap < 3 MB, trang đứng yên 3 s tốn < 150 ms CPU (không vòng khung hình chạy nền), xong trò chơi → pháo tự gỡ canvas.
// @standards PERFORMANCE §4, §8, rule 4, rule 8, MOB-01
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

const open = async (opts: { readonly width?: number; readonly reduced?: boolean } = {}): Promise<Page> => {
  const width = opts.width ?? 1280;
  const page = await browser.newPage({ locale: "vi-VN", viewport: { width, height: 800 }, reducedMotion: opts.reduced ? "reduce" : "no-preference", isMobile: width < 768, hasTouch: width < 768 });
  await page.goto(`${site.url}/hoc?delight=1`);
  await page.getByTestId("chapy").waitFor({ timeout: 15_000 });
  return page;
};

/** Chỉ số CDP (Chrome). */
async function metrics(page: Page): Promise<Map<string, number>> {
  const cdp = await page.context().newCDPSession(page);
  await cdp.send("Performance.enable");
  const r = await cdp.send("Performance.getMetrics");
  return new Map(r.metrics.map((m) => [m.name, m.value]));
}

describe("Chapy mascot", () => {
  it("talks, gets angry, cries and rests on taps; can be hidden", async () => {
    const page = await open();
    const chapy = page.getByTestId("chapy");
    const moods: (string | null)[] = [];
    for (let i = 0; i < 4; i += 1) {
      await chapy.locator(".dl-chapy-body").click({ force: true }); // Chapy đang đi: bấm đúng hình
      moods.push(await chapy.getAttribute("data-mood"));
    }
    expect(moods).toEqual(["talk", "angry", "cry", "sleep"]);
    expect((await chapy.locator(".dl-bubble").textContent()) ?? "").toContain("Zzz");
    await chapy.locator(".dl-hide").click({ force: true });
    expect(await page.getByTestId("chapy").count()).toBe(0);
    await page.close();
  }, 60_000);

  it("rests still in the nest under reduced motion, with no animated cursor", async () => {
    const page = await open({ reduced: true });
    expect(await page.getByTestId("chapy").getAttribute("data-mood")).toBe("sleep");
    expect(await page.locator(".dl-cursor-dot").count()).toBe(0);
    await page.close();
  }, 60_000);

  it("shows the smooth cursor and the card pointer mode on a mouse device", async () => {
    const page = await open();
    await page.mouse.move(200, 200);
    await page.mouse.move(400, 300, { steps: 8 });
    expect(await page.locator("html").getAttribute("data-cursor")).toBe("on");
    const card = page.locator(".ln-corner, .hm-card").first();
    await card.hover();
    expect(await page.locator(".dl-cursor-ring").getAttribute("data-mode")).toBe("card");
    await page.close();
  }, 60_000);

  it("fits a 360 px phone without horizontal overflow", async () => {
    const page = await open({ width: 360 });
    expect(await layoutProblems(page)).toEqual([]);
    await page.close();
  }, 60_000);
});

/** JS heap sau khi dọn rác (CDP) của /hoc, có hoặc không bật hiệu ứng. */
async function settledHeap(delight: boolean): Promise<number> {
  const page = await browser.newPage({ locale: "vi-VN", viewport: { width: 1280, height: 800 } });
  await page.goto(`${site.url}/hoc${delight ? "?delight=1" : ""}`);
  if (delight) await page.getByTestId("chapy").waitFor({ timeout: 15_000 });
  else await page.waitForTimeout(3000); // cùng thời gian chờ như khi tải hiệu ứng
  const cdp = await page.context().newCDPSession(page);
  await cdp.send("HeapProfiler.collectGarbage");
  const heap = (await metrics(page)).get("JSHeapUsedSize") ?? 0;
  await page.close();
  return heap;
}

describe("performance budget of the effects", () => {
  it("adds < 1.5 MB JS heap after garbage collection", async () => {
    const base = await settledHeap(false);
    const withFx = await settledHeap(true);
    expect(withFx - base).toBeLessThan(1_500_000);
  }, 90_000);

  it("stays near-idle on the CPU while Chapy rests and the mouse is still", async () => {
    const page = await open({ reduced: true }); // Chapy nằm ở tổ: không được có vòng khung hình chạy nền
    await page.waitForTimeout(1000);
    const before = await metrics(page);
    await page.waitForTimeout(3000);
    const after = await metrics(page);
    expect(((after.get("TaskDuration") ?? 0) - (before.get("TaskDuration") ?? 0)) * 1000).toBeLessThan(150);
    await page.close();
  }, 60_000);

  it("a sleeping Chapy stops repainting after its short Zzz animation (long idle visits stay free)", async () => {
    const page = await open();
    for (let i = 0; i < 4; i += 1) await page.getByTestId("chapy").locator(".dl-chapy-body").click({ force: true });
    expect(await page.getByTestId("chapy").getAttribute("data-mood")).toBe("sleep");
    await page.waitForTimeout(9000); // 3 nhịp × 2,4 s + đường về tổ
    const before = await metrics(page);
    await page.waitForTimeout(3000);
    const after = await metrics(page);
    expect(((after.get("TaskDuration") ?? 0) - (before.get("TaskDuration") ?? 0)) * 1000).toBeLessThan(60);
    expect((after.get("RecalcStyleCount") ?? 0) - (before.get("RecalcStyleCount") ?? 0)).toBeLessThan(5);
    await page.close();
  }, 60_000);

  it("walking Chapy costs < 300 ms CPU over 3 s (CSS transitions, no JS frame loop)", async () => {
    const page = await open();
    await page.waitForTimeout(1000);
    const before = await metrics(page);
    await page.waitForTimeout(3000);
    const after = await metrics(page);
    expect(((after.get("TaskDuration") ?? 0) - (before.get("TaskDuration") ?? 0)) * 1000).toBeLessThan(300);
    await page.close();
  }, 60_000);
});
