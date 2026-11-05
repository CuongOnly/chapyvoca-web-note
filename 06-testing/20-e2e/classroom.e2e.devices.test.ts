// @purpose Spec single-page-classroom "Everything happens in one page" + host-shell prefs + i18n switch, in one tab.
// @standards UX-03, SEC-12, SEC-03, CC-13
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
