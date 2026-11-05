// @purpose Spec content-import + lesson-questions + rich-text-katex trên bản build thật: nhập câu hỏi, hỏi trước – gọi tên sau, công thức KaTeX.
// @standards UX-01..03, SEC-24, CC-13 (dữ liệu giả trong 40-fixtures)
import { resolve } from "node:path";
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

describe("Teachers can import from the classroom page", () => {
  it("Import and save: preview shows valid rows and row errors; count survives a reload", async () => {
    const context = await browser.newContext();
    const page = await context.newPage();
    await page.goto(`${server.url}/lop-hoc`);
    await page.getByTestId("classroom-ready").waitFor();
    await page.getByTestId("qb-count").waitFor();
    await page.getByTestId("qb-file").setInputFiles(resolve(import.meta.dirname, "../40-fixtures/synthetic/questions.csv"));
    await page.getByTestId("qb-preview").waitFor({ timeout: 10_000 });
    expect(await page.getByTestId("qb-valid").textContent()).toContain("3");
    expect(await page.getByTestId("qb-preview").textContent()).toContain("5"); // dòng 5 thiếu đáp án
    await page.getByTestId("qb-save").click();
    await page.getByTestId("qb-preview").waitFor({ state: "detached" });
    expect(await page.getByTestId("qb-count").textContent()).toContain("3");
    await page.reload();
    await page.getByTestId("classroom-ready").waitFor();
    await expect.poll(async () => page.getByTestId("qb-count").textContent()).toContain("3");
    await context.close();
  });

  it("Hostile file: a fake .xlsx is a friendly error, nothing saved", async () => {
    const context = await browser.newContext();
    const page = await context.newPage();
    await page.goto(`${server.url}/lop-hoc`);
    await page.getByTestId("classroom-ready").waitFor();
    await page.getByTestId("qb-count").waitFor();
    await page.getByTestId("qb-file").setInputFiles(resolve(import.meta.dirname, "../40-fixtures/hostile/not-really.xlsx"));
    await page.getByTestId("qb-error").waitFor({ timeout: 10_000 });
    expect(await page.getByTestId("qb-count").textContent()).toContain("0");
    await context.close();
  });
});

describe("Ask first, call after", () => {
  it("Next question fills the stage, PageDown moves it aside without spinning, judging reveals the answer", async () => {
    const context = await browser.newContext({ reducedMotion: "reduce" });
    const page = await context.newPage();
    await page.goto(`${server.url}/lop-hoc`);
    await page.getByTestId("classroom-ready").waitFor();
    await page.getByTestId("qb-count").waitFor();
    await page.getByTestId("qb-file").setInputFiles(resolve(import.meta.dirname, "../40-fixtures/synthetic/questions.csv"));
    await page.getByTestId("qb-save").click();
    await page.getByTestId("roster-new").click();
    await page.getByTestId("roster-name").fill("Lớp 3C");
    await page.getByTestId("roster-names").fill("Hà An\nLý Bình\nTô Chi");
    await page.getByTestId("roster-teams").selectOption("2");
    await page.getByTestId("roster-save").click();
    await page.getByTestId("roster-count").waitFor();
    await page.getByTestId("pick-magic-wheel").click();
    await page.getByTestId("next-question").click();
    const card = page.getByTestId("question-card");
    await card.waitFor();
    expect(await card.getAttribute("data-view")).toBe("full");
    expect(await card.textContent()).toContain("5 x 6");
    await page.keyboard.press("PageDown");
    await expect.poll(() => card.getAttribute("data-view")).toBe("corner");
    expect(await page.getByTestId("wheel-result").isHidden()).toBe(true); // không quay
    await page.getByTestId("wheel-spin").click();
    await page.getByTestId("judge-correct").click();
    await page.getByTestId("question-answer").waitFor();
    expect(await page.getByTestId("question-answer").textContent()).toContain("30");
    await context.close();
  });
});

describe("Formulas render without trusting the data", () => {
  it("A TeX question shows KaTeX formulas on the stage", async () => {
    const context = await browser.newContext({ reducedMotion: "reduce" });
    const page = await context.newPage();
    await page.goto(`${server.url}/lop-hoc`);
    await page.getByTestId("classroom-ready").waitFor();
    await page.getByTestId("qb-count").waitFor();
    await page.getByTestId("qb-file").setInputFiles(resolve(import.meta.dirname, "../40-fixtures/synthetic/questions-tex.csv"));
    await page.getByTestId("qb-save").click();
    await page.getByTestId("roster-new").click();
    await page.getByTestId("roster-name").fill("Lớp 7A");
    await page.getByTestId("roster-names").fill("Hà An\nLý Bình");
    await page.getByTestId("roster-save").click();
    await page.getByTestId("roster-count").waitFor();
    await page.getByTestId("pick-magic-wheel").click();
    await page.getByTestId("next-question").click();
    await page.locator("[data-testid=question-card] .katex").first().waitFor({ timeout: 10_000 });
    expect(await page.locator("[data-testid=question-card] .katex").count()).toBeGreaterThanOrEqual(5); // đề + 4 phương án
    expect(await page.locator("[data-testid=question-card] a, [data-testid=question-card] script").count()).toBe(0);
    await context.close();
  });
});
