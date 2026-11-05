// @purpose Spec pwa-offline: sau một lần mở có mạng, lớp học mở lại và chơi được khi mất mạng; bản mới không tự tải lại trang.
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

describe("The classroom works offline after one visit", () => {
  it("Wi-Fi drops before the lesson: reload shows the classroom and the wheel mounts", async () => {
    const context = await browser.newContext();
    const page = await context.newPage();
    await page.goto(`${server.url}/lop-hoc`);
    await page.getByTestId("classroom-ready").waitFor();
    await page.getByTestId("offline-ready").waitFor({ timeout: 15_000 }); // service worker đã precache xong
    await context.setOffline(true);
    await page.reload();
    await page.getByTestId("classroom-ready").waitFor({ timeout: 10_000 });
    await page.getByTestId("pick-magic-wheel").click();
    await page.getByTestId("wheel-disc").waitFor({ timeout: 10_000 }); // chunk game lấy từ cache
    await page.goto(`${server.url}/`); // trang giới thiệu cũng mở được
    expect(await page.title()).toContain("ChapyVoca");
    await context.close();
  });
});
