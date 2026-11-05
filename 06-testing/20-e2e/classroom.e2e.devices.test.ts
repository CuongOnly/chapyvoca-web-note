// @purpose Spec single-page-classroom "Everything happens in one page" + host-shell prefs + i18n switch, in one tab.
// @standards UX-03, SEC-12, SEC-03, CC-13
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

/** Resolves once IndexedDB really holds quiet=true (a teacher never reloads within milliseconds). */
async function waitForSavedQuiet(page: Page): Promise<void> {
  await page.waitForFunction(() => new Promise<boolean>((done) => {
    const open = indexedDB.open("classplay-prefs");
    open.onsuccess = () => {
      const get = open.result.transaction("prefs").objectStore("prefs").get("quiet");
      get.onsuccess = () => {
        const row: unknown = get.result;
        done(typeof row === "object" && row !== null && "value" in row && row.value === true);
        open.result.close();
      };
      get.onerror = () => { done(false); };
    };
    open.onerror = () => { done(false); };
  }));
}

describe("Everything happens in one page", () => {
  it("Present on the projector", async () => {
    const context = await browser.newContext();
    const page = await context.newPage();
    await page.goto(`${server.url}/lop-hoc`);
    await page.getByTestId("classroom-ready").waitFor();
    await page.getByTestId("theme-select").selectOption("g6-9");
    await page.getByTestId("present-toggle").click();
    await page.waitForFunction(() => document.querySelector(".cp-stage-area.is-presenting") !== null);
    expect(context.pages()).toHaveLength(1); // no second window
    await page.keyboard.press("f"); // F toggles back (Esc is handled natively by the browser)
    await page.waitForFunction(() => document.querySelector(".cp-stage-area.is-presenting") === null);
    expect(await page.locator("html").getAttribute("data-theme")).toBe("g6-9"); // choices kept
    await context.close();
  });

  it.each(["/console", "/stage", "/app"])("Old links keep working: %s", async (path) => {
    const page = await browser.newPage();
    await page.goto(`${server.url}${path}`);
    await page.getByTestId("classroom-ready").waitFor();
    expect(new URL(page.url()).pathname).toBe("/lop-hoc");
    await page.close();
  });

  it("Teacher switches to English (one tab) and preferences survive a reload", async () => {
    const context = await browser.newContext();
    const page = await context.newPage();
    await page.goto(`${server.url}/lop-hoc`);
    await page.getByTestId("classroom-ready").waitFor();
    await page.getByTestId("locale-en").click();
    await page.waitForFunction(() => document.documentElement.lang === "en", undefined, { timeout: 1000 });
    await page.getByTestId("quiet-toggle").click();
    await waitForSavedQuiet(page);
    await page.reload();
    await page.getByTestId("classroom-ready").waitFor();
    const attrs = await page.evaluate(() => ({ lang: document.documentElement.lang, motion: document.documentElement.dataset["motion"], ls: localStorage.length }));
    expect(attrs).toEqual({ lang: "en", motion: "reduced", ls: 0 });
    await context.close();
  });

  it("OS reduced motion switched on mid-lesson stops Chapy at once", async () => {
    const page = await browser.newPage();
    await page.goto(`${server.url}/lop-hoc`);
    await page.getByTestId("classroom-ready").waitFor();
    await page.emulateMedia({ reducedMotion: "reduce" });
    await page.waitForFunction(() => document.getAnimations().length === 0, undefined, { timeout: 1000 });
    await page.waitForFunction(() => document.documentElement.dataset["motion"] === "reduced", undefined, { timeout: 1000 });
    await page.close();
  });
});

describe("Classes survive reloads and can be backed up", () => {
  it("Create a class from a pasted list, reload, still selected", async () => {
    const context = await browser.newContext();
    const page = await context.newPage();
    await page.goto(`${server.url}/lop-hoc`);
    await page.getByTestId("classroom-ready").waitFor();
    await page.getByTestId("roster-new").click();
    await page.getByTestId("roster-name").fill("Lớp 3A");
    await page.getByTestId("roster-names").fill("Nguyễn Văn An\nTrần Thị Bình\nLê Minh Cường\nPhạm Thu Dung");
    await page.getByTestId("roster-teams").selectOption("2");
    await page.getByTestId("roster-save").click();
    await page.getByTestId("roster-count").waitFor();
    expect(await page.getByTestId("roster-count").textContent()).toContain("4");
    await page.reload();
    await page.getByTestId("classroom-ready").waitFor();
    await page.getByTestId("roster-count").waitFor();
    expect(await page.getByTestId("roster-select").inputValue()).not.toBe("");
    expect(await page.locator("[data-testid=roster-select] option:checked").textContent()).toContain("Lớp 3A");
    await context.close();
  });

  it("Invalid list shows a friendly error and saves nothing", async () => {
    const context = await browser.newContext();
    const page = await context.newPage();
    await page.goto(`${server.url}/lop-hoc`);
    await page.getByTestId("classroom-ready").waitFor();
    await page.getByTestId("roster-new").click();
    await page.getByTestId("roster-name").fill("Lớp trống");
    await page.getByTestId("roster-save").click();
    await page.getByTestId("roster-error").waitFor();
    expect(await page.getByTestId("roster-select").count()).toBe(0);
    await context.close();
  });
});

describe("Magic wheel in the classroom", () => {
  it("The wheel lands on the decided student and shows the name", async () => {
    const context = await browser.newContext();
    const page = await context.newPage();
    await page.goto(`${server.url}/lop-hoc`);
    await page.getByTestId("classroom-ready").waitFor();
    await page.getByTestId("roster-new").click();
    await page.getByTestId("roster-name").fill("Lớp 4B");
    await page.getByTestId("roster-names").fill("Nguyễn Văn An\nTrần Thị Bình\nLê Minh Cường\nPhạm Thu Dung\nVõ Gia Huy");
    await page.getByTestId("roster-save").click();
    await page.getByTestId("roster-count").waitFor();
    await page.getByTestId("pick-magic-wheel").click();
    await page.getByTestId("wheel-spin").click();
    const card = page.getByTestId("wheel-result");
    await card.waitFor({ state: "visible", timeout: 12_000 });
    const text = await card.textContent();
    expect(["An", "Bình", "Cường", "Dung", "Huy"].some((n) => text?.includes(n))).toBe(true);
    // Ô dưới kim = ô được đánh dấu thắng (kết quả quyết định trước, hình chỉ diễn tới đó)
    const winner = await page.evaluate(() => document.querySelector(".mw-slice.is-winner text")?.textContent ?? "");
    expect(text).toContain(winner.replace("…", ""));
    await context.close();
  });

  it("Quiet mode shows the result without spinning", async () => {
    const context = await browser.newContext({ reducedMotion: "reduce" });
    const page = await context.newPage();
    await page.goto(`${server.url}/lop-hoc`);
    await page.getByTestId("classroom-ready").waitFor();
    await page.getByTestId("roster-new").click();
    await page.getByTestId("roster-name").fill("Lớp 2C");
    await page.getByTestId("roster-names").fill("Hà An\nLý Bình");
    await page.getByTestId("roster-save").click();
    await page.getByTestId("roster-count").waitFor();
    await page.getByTestId("pick-magic-wheel").click();
    await page.getByTestId("wheel-spin").click();
    await page.getByTestId("wheel-result").waitFor({ state: "visible", timeout: 1000 });
    await context.close();
  });
});

describe("Turn flow on the stage", () => {
  /** Lớp 2 bạn, 1 tổ (mọi lượt cộng cho cùng một tổ) → mở Vòng quay. */
  async function wheelWithClass(page: Page): Promise<void> {
    await page.goto(`${server.url}/lop-hoc`);
    await page.getByTestId("classroom-ready").waitFor();
    await page.getByTestId("roster-new").click();
    await page.getByTestId("roster-name").fill("Lớp 5A");
    await page.getByTestId("roster-names").fill("Hà An\nLý Bình");
    await page.getByTestId("roster-teams").selectOption("0");
    await page.getByTestId("roster-save").click();
    await page.getByTestId("roster-count").waitFor();
    await page.getByTestId("pick-magic-wheel").click();
    await page.getByTestId("wheel-spin").waitFor();
  }

  it("Next after the name is shown: correct points, no second spin, events saved", async () => {
    const context = await browser.newContext({ reducedMotion: "reduce" });
    const page = await context.newPage();
    await wheelWithClass(page);
    await page.getByTestId("wheel-spin").click();
    await page.getByTestId("judge-bar").waitFor({ timeout: 2000 });
    await page.keyboard.press("PageDown");
    await page.getByTestId("judge-bar").waitFor({ state: "detached", timeout: 2000 });
    const counts = (): Promise<number> => page.evaluate(() => new Promise<number>((done) => {
      const open = indexedDB.open("classplay-data");
      open.onsuccess = () => {
        const all = open.result.transaction("events").objectStore("events").getAll();
        all.onsuccess = () => {
          const rows: unknown = all.result;
          const types = Array.isArray(rows) ? rows.map((r: { event?: { type?: string } }) => r.event?.type ?? "") : [];
          done(types.filter((t) => t === "draw.made").length * 100 + types.filter((t) => t === "answer.judged").length);
          open.result.close();
        };
      };
    }));
    await expect.poll(counts, { timeout: 3000 }).toBe(101); // một lần bốc thăm (PageDown không quay lại), một lần chấm; lớp không tổ → không có points.awarded
    await context.close();
  });

  it("Teams on the stage show points after a correct answer", async () => {
    const context = await browser.newContext({ reducedMotion: "reduce" });
    const page = await context.newPage();
    await page.goto(`${server.url}/lop-hoc`);
    await page.getByTestId("classroom-ready").waitFor();
    await page.getByTestId("roster-new").click();
    await page.getByTestId("roster-name").fill("Lớp 5B");
    await page.getByTestId("roster-names").fill("Hà An\nLý Bình\nTô Chi\nVũ Dương");
    await page.getByTestId("roster-teams").selectOption("2");
    await page.getByTestId("roster-save").click();
    await page.getByTestId("roster-count").waitFor();
    await page.getByTestId("pick-magic-wheel").click();
    await page.getByTestId("scoreboard").waitFor();
    await page.getByTestId("wheel-spin").click();
    await page.getByTestId("judge-correct").click();
    const totals = await page.locator("[data-testid=scoreboard] .lr-score__num").allTextContents();
    expect(totals.map(Number).reduce((a, b) => a + b, 0)).toBe(10);
    await context.close();
  });
});

describe("Spotlight for the whole class", () => {
  it("The spotlight stops on the decided student (30 names)", async () => {
    const context = await browser.newContext();
    const page = await context.newPage();
    await page.goto(`${server.url}/lop-hoc`);
    await page.getByTestId("classroom-ready").waitFor();
    await page.getByTestId("roster-new").click();
    await page.getByTestId("roster-name").fill("Lớp 6A");
    await page.getByTestId("roster-names").fill(Array.from({ length: 30 }, (_, i) => `Học Sinh Số${String(i + 1)}`).join("\n"));
    await page.getByTestId("roster-save").click();
    await page.getByTestId("roster-count").waitFor();
    await page.getByTestId("pick-radar-spotlight").click();
    await page.getByTestId("spot-go").click();
    const result = page.getByTestId("spot-result");
    await result.waitFor({ state: "visible", timeout: 12_000 });
    const chosen = await page.locator(".rs-card.is-chosen .rs-card__name").textContent();
    expect(chosen).toBeTruthy();
    expect(await result.textContent()).toContain(chosen ?? "?");
    expect(await page.locator(".rs-card.is-chosen").count()).toBe(1);
    await context.close();
  });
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
