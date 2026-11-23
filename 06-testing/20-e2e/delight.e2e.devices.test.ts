// @purpose Spec delight (add-delight-effects, add-mascot-studio) đầu-cuối trên bản build thật: Chapy (bản thiết kế studio) xuất hiện sau khi trang rảnh với lời chào, MỘT tư thế trong DOM, mỗi lần chạm → tư thế khác + lời thoại; cấu hình quản trị (màu lông, cỡ điện thoại, lời chào, tắt) có hiệu lực; nút ẩn gỡ Chapy; giảm chuyển động → đứng yên, không con trỏ động; điện thoại: nhỏ xinh phía trên thanh điều hướng, 360 px không tràn; HIỆU NĂNG (CDP): heap < 1,5 MB, đứng yên tốn ít CPU, ngủ lâu → dừng vẽ lại.
// @standards PERFORMANCE §4, §8, rule 4, rule 8, MOB-01
import { chromium, type Browser, type Page } from "@playwright/test";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { layoutProblems } from "../50-devices/viewports";
import { pretendGpu } from "../50-devices/pretend-gpu";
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

/** Cài đặt quản trị giả: phiên bản mới → trang tải cài đặt (như khi quản trị vừa lưu). */
async function fakeSettings(page: Page, values: Readonly<Record<string, unknown>>): Promise<void> {
  await page.route("**/api/public/version", (r) => r.fulfill({ json: { settings: 7, i18n: 0 } }));
  await page.route("**/api/public/settings", (r) => r.fulfill({ json: { values } }));
}

const open = async (opts: { readonly width?: number; readonly reduced?: boolean; readonly settings?: Readonly<Record<string, unknown>> } = {}): Promise<Page> => {
  const width = opts.width ?? 1280;
  const page = await browser.newPage({ locale: "vi-VN", viewport: { width, height: 800 }, reducedMotion: opts.reduced ? "reduce" : "no-preference", isMobile: width < 768, hasTouch: width < 768 });
  await pretendGpu(page); // máy test vẽ bằng phần mềm → tier low tắt hiệu ứng; giả một GPU thật
  if (opts.settings) await fakeSettings(page, opts.settings);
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
  it("greets, keeps one pose in the DOM; tap 1 runs fast, tap 2 cries, tap 3 sleeps; can be hidden", async () => {
    const page = await open();
    const chapy = page.getByTestId("chapy");
    await chapy.locator(".pose-group").first().waitFor({ timeout: 10_000 });
    expect((await chapy.locator(".dl-bubble").textContent()) ?? "").toContain("Chapy");
    expect(await chapy.locator(".pose-group").count()).toBe(1); // không bao giờ để 10 tư thế trong DOM
    const poses: (string | null)[] = [await chapy.getAttribute("data-pose")];
    for (let i = 0; i < 3; i += 1) {
      await chapy.locator(".dl-chapy-body").click({ force: true });
      poses.push(await chapy.getAttribute("data-pose"));
      expect(await chapy.getAttribute("data-pokes")).toBe(String(i + 1)); // mỗi lần chạm có hạt bay lên (hạt tự gỡ sau 0,76 s)
    }
    expect(poses.slice(1)).toEqual(["walk", "cry", "sleep"]);
    expect(await chapy.locator(".dl-chapy-sleep-cue").isVisible()).toBe(true);
    await expect.poll(() => chapy.locator(".pose-group").count()).toBe(1);
    await chapy.locator(".dl-hide").click({ force: true });
    expect(await page.getByTestId("chapy").count()).toBe(0);
    await page.close();
  }, 60_000);

  it("follows the admin settings: fur colour, greeting, small on phones, off", async () => {
    const page = await open({ width: 390, settings: { "mascot.palette": "sakura", "mascot.greeting": "Chào lớp 3A!", "mascot.mobile": "small" } });
    const chapy = page.getByTestId("chapy");
    await expect.poll(() => chapy.getAttribute("data-palette"), { timeout: 10_000 }).toBe("sakura"); // cài đặt mới tới → Chapy dựng lại
    await expect.poll(() => chapy.locator(".dl-bubble").textContent()).toBe("Chào lớp 3A!");
    const box = await chapy.locator(".dl-chapy-body").boundingBox();
    expect(box?.width ?? 0).toBeLessThanOrEqual(70); // nhỏ xinh trên điện thoại
    expect((box?.y ?? 0) + (box?.height ?? 0)).toBeLessThan(800 - 80); // nằm trên thanh điều hướng dưới
    expect(await layoutProblems(page)).toEqual([]);
    await page.close();
    const off = await browser.newPage({ viewport: { width: 1280, height: 800 } });
    await fakeSettings(off, { "mascot.enabled": false });
    await off.goto(`${site.url}/hoc?delight=1`);
    await off.waitForTimeout(4000);
    expect(await off.getByTestId("chapy").count()).toBe(0);
    await off.close();
  }, 60_000);

  it("stands still under reduced motion, with no animated cursor", async () => {
    const page = await open({ reduced: true });
    await page.waitForTimeout(1500);
    const chapy = page.getByTestId("chapy");
    expect(await chapy.evaluate((el) => getComputedStyle(el).transform)).toMatch(/^(none|matrix(1, 0, 0, 1, 0, 0))$/u);
    expect(await chapy.getAttribute("data-moving")).not.toBe("yes");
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

  it("a browser drawing without a GPU drops to tier low: no glass blur in the header (smooth scrolling)", async () => {
    const page = await browser.newPage({ viewport: { width: 1280, height: 800 } }); // không pretendGpu: SwiftShader = vẽ bằng phần mềm
    await page.goto(`${site.url}/`);
    await expect.poll(() => page.locator("html").getAttribute("data-tier"), { timeout: 10_000 }).toBe("low");
    expect(await page.locator(".sh-bar").evaluate((el) => getComputedStyle(el).backdropFilter)).toBe("none");
    await page.close();
  }, 30_000);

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
    const page = await open({ reduced: true }); // Chapy đứng yên: không được có vòng khung hình chạy nền
    await page.waitForTimeout(1000);
    const before = await metrics(page);
    await page.waitForTimeout(3000);
    const after = await metrics(page);
    expect(((after.get("TaskDuration") ?? 0) - (before.get("TaskDuration") ?? 0)) * 1000).toBeLessThan(150);
    await page.close();
  }, 60_000);

  it("a Chapy left alone never sleeps; tapped 3 times it sleeps and then stops repainting", async () => {
    const page = await open({ settings: { "mascot.idleSeconds": 600 } });
    const chapy = page.getByTestId("chapy");
    await chapy.locator(".pose-group").first().waitFor({ timeout: 10_000 });
    await page.waitForTimeout(12_000); // hơn một nhịp hành động: vẫn không tự ngủ
    expect(await chapy.getAttribute("data-pose")).not.toBe("sleep");
    for (let i = 0; i < 3; i += 1) await chapy.locator(".dl-chapy-body").click({ force: true });
    expect(await chapy.getAttribute("data-pose")).toBe("sleep");
    await expect.poll(() => chapy.getAttribute("data-rest"), { timeout: 15_000 }).toBe("yes");
    const before = await metrics(page);
    await page.waitForTimeout(3000);
    const after = await metrics(page);
    expect(((after.get("TaskDuration") ?? 0) - (before.get("TaskDuration") ?? 0)) * 1000).toBeLessThan(60);
    expect((after.get("RecalcStyleCount") ?? 0) - (before.get("RecalcStyleCount") ?? 0)).toBeLessThan(5);
    await page.close();
  }, 90_000);

  it("an animated, walking Chapy costs < 300 ms CPU over 3 s (CSS transitions, no JS frame loop)", async () => {
    const page = await open();
    await page.getByTestId("chapy").locator(".pose-group").first().waitFor({ timeout: 10_000 });
    await page.waitForTimeout(1000);
    const before = await metrics(page);
    await page.waitForTimeout(3000);
    const after = await metrics(page);
    expect(((after.get("TaskDuration") ?? 0) - (before.get("TaskDuration") ?? 0)) * 1000).toBeLessThan(300);
    await page.close();
  }, 60_000);
});
