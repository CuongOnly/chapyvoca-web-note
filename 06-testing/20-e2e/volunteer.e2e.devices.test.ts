// @purpose Spec volunteer-answers trên bản build thật: chạm ô xung phong + PageDown = một lượt đúng (+10 cho tổ, không quay), tổng kết tiết có nhãn tích cực.
// @standards UX-01 (≤ 1 thao tác mỗi lượt), UX-02, UX-06, CC-13 (tên giả)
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

describe("Volunteers", () => {
  it("A volunteer tile then PageDown judges correct for that student; the recap tags them", async () => {
    const context = await browser.newContext({ reducedMotion: "reduce" });
    const page = await context.newPage();
    await page.goto(`${server.url}/lop-hoc`);
    await page.getByTestId("classroom-ready").waitFor();
    await page.getByTestId("roster-new").click();
    await page.getByTestId("roster-name").fill("Lớp 4C");
    await page.getByTestId("roster-names").fill("Hà An\nLý Bình\nTô Chi\nVũ Dương");
    await page.getByTestId("roster-teams").selectOption("2");
    await page.getByTestId("roster-save").click();
    await page.getByTestId("roster-count").waitFor();
    await page.getByTestId("pick-magic-wheel").click();
    await page.getByTestId("volunteers").waitFor();
    await page.getByTestId("volunteers").getByRole("button", { name: /Chi/ }).click();
    await page.getByTestId("judge-bar").waitFor({ timeout: 2000 });
    await page.keyboard.press("PageDown");
    await page.getByTestId("judge-bar").waitFor({ state: "detached", timeout: 2000 });
    const totals = await page.locator("[data-testid=scoreboard] .lr-score__num").allTextContents();
    expect(totals.map(Number).reduce((a, b) => a + b, 0)).toBe(10);
    await page.getByTestId("recap-open").click();
    const recap = page.getByTestId("recap");
    await recap.waitFor();
    expect(await recap.textContent()).toMatch(/Chi.*Xung phong.*Trả lời đúng/s);
    expect(await recap.textContent()).toContain("An"); // chưa được gọi → lần sau ưu tiên
    await context.close();
  });
});
