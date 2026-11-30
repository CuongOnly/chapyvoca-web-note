// @purpose Spec pwa-offline: sau một lần mở có mạng, trang chủ mở lại được khi mất mạng (service worker); lớp học đã đóng (retire-classroom).
// @standards PERFORMANCE §6 (offline precache), UX-01, CC-13
import { chromium, type Browser } from "@playwright/test";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { serveDist, type DistServer } from "../50-devices/serve-dist";

let browser: Browser;
let server: DistServer;
beforeAll(async () => {
  server = await serveDist();
  browser = await chromium.launch();
});
afterAll(async () => {
  await browser.close();
  await server.close();
});

describe("The site works offline after one visit", () => {
  it("Wi-Fi drops: reload still shows the home page from the service worker cache", async () => {
    const context = await browser.newContext();
    const page = await context.newPage();
    await page.goto(`${server.url}/`);
    await page.getByTestId("landing-ready").waitFor();
    await page.evaluate(async () => { await navigator.serviceWorker.ready; }); // service worker đã cài + precache xong
    await page.reload(); // từ lần tải này service worker điều khiển trang
    await page.waitForFunction(() => navigator.serviceWorker.controller !== null, undefined, { timeout: 15_000 });
    await context.setOffline(true);
    await page.reload();
    await page.getByTestId("landing-ready").waitFor({ timeout: 10_000 });
    expect(await page.title()).toContain("ChapyVoca");
    await context.close();
  });
});
