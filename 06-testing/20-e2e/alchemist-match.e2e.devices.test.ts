// @purpose Spec game-alchemist-match trên bản build thật: nhập câu "ghép cặp" (CSV), chọn game, ghép đúng hết → tổ đang tới lượt +10 trên bảng điểm; không câu ghép cặp → hướng dẫn nhập.
// @standards UX-01, rule 6, MOB, CC-13 (dữ liệu giả trong 40-fixtures)
import { resolve } from "node:path";
import { chromium, type Browser, type Page } from "@playwright/test";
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

/** Lớp 2 tổ + mở trang lớp học. */
async function classWithTeams(page: Page): Promise<void> {
  await page.goto(`${server.url}/lop-hoc`);
  await page.getByTestId("classroom-ready").waitFor();
  await page.getByTestId("roster-new").click();
  await page.getByTestId("roster-name").fill("Lớp 8A");
  await page.getByTestId("roster-names").fill("Hà An\nLý Bình\nTô Chi\nVũ Dương");
  await page.getByTestId("roster-teams").selectOption("2");
  await page.getByTestId("roster-save").click();
  await page.getByTestId("roster-count").waitFor();
}

describe("Alchemist Match", () => {
  it("Imported pairs: matching every flask gives the team on turn +10", async () => {
    const context = await browser.newContext({ reducedMotion: "reduce" });
    const page = await context.newPage();
    await classWithTeams(page);
    await page.getByTestId("qb-file").setInputFiles(resolve(import.meta.dirname, "../40-fixtures/synthetic/questions-pairs.csv"));
    await page.getByTestId("qb-preview").waitFor({ timeout: 10_000 });
    await page.getByTestId("qb-save").click();
    await page.getByTestId("qb-preview").waitFor({ state: "detached" });
    await page.getByTestId("pick-alchemist-match").click();
    await page.locator(".am-flask[data-side=left]").first().waitFor({ timeout: 10_000 });
    const pairs: Record<string, string> = { H2O: "Nước", NaCl: "Muối ăn", CO2: "Khí cacbonic", O2: "Khí oxi" };
    for (const [left, right] of Object.entries(pairs)) {
      await page.locator(".am-col--left").getByRole("button", { name: left, exact: true }).click();
      await page.locator(".am-col--right").getByRole("button", { name: right, exact: true }).click();
    }
    await expect.poll(async () => (await page.locator("[data-testid=scoreboard] .lr-score__num").allTextContents()).map(Number).reduce((a, b) => a + b, 0)).toBe(10);
    expect(await page.locator(".am-status").textContent()).toMatch(/Hoàn thành/);
    await context.close();
  });

  it("Without pairs questions the game explains how to add them", async () => {
    const context = await browser.newContext({ reducedMotion: "reduce" });
    const page = await context.newPage();
    await classWithTeams(page);
    await page.getByTestId("pick-alchemist-match").click();
    await expect.poll(async () => page.locator(".am-status").textContent(), { timeout: 10_000 }).toMatch(/ghép cặp/);
    await context.close();
  });
});
