// @purpose Spec host-shell "Console opens a Stage that follows it" + i18n "Teacher switches to English" across two windows.
// @standards SEC-12, UX-03, CC-13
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

describe("Console opens a Stage that follows it", () => {
  it("Open the Stage and switch language", async () => {
    const context = await browser.newContext();
    const consolePage = await context.newPage();
    await consolePage.goto(`${server.url}/console`);
    await consolePage.getByTestId("console-ready").waitFor();
    const [stage] = await Promise.all([context.waitForEvent("page"), consolePage.getByTestId("open-stage").click()]);
    await stage.getByTestId("stage-ready").waitFor();
    expect(await stage.locator("html").getAttribute("lang")).toBe("vi");

    await consolePage.getByTestId("locale-en").click();
    await stage.waitForFunction(() => document.documentElement.lang === "en", undefined, { timeout: 1000 });
    expect(await consolePage.locator("html").getAttribute("lang")).toBe("en");
    expect(await stage.getByTestId("stage-waiting").innerText()).toMatch(/[A-Za-z]/);
    expect(await stage.getByTestId("stage-waiting").innerText()).not.toMatch(/Chờ/);
    await context.close();
  });

  it("Preferences survive a reload", async () => {
    const context = await browser.newContext();
    const page = await context.newPage();
    await page.goto(`${server.url}/console`);
    await page.getByTestId("console-ready").waitFor();
    await page.getByTestId("locale-en").click();
    await page.getByTestId("theme-select").selectOption("g6-9");
    await page.getByTestId("quiet-toggle").click();
    await waitForSavedQuiet(page);
    await page.reload();
    await page.getByTestId("console-ready").waitFor();
    const attrs = await page.evaluate(() => ({ ...Object.fromEntries(Object.entries(document.documentElement.dataset)), lang: document.documentElement.lang, ls: localStorage.length }));
    expect(attrs).toMatchObject({ lang: "en", theme: "g6-9", motion: "reduced", ls: 0 });
    await context.close();
  });
});

describe("Quiet and reduced motion always win", () => {
  it("OS reduced motion switched on mid-lesson stops Chapy at once", async () => {
    const page = await browser.newPage();
    await page.goto(`${server.url}/stage`);
    await page.getByTestId("stage-ready").waitFor();
    expect(await page.evaluate(() => document.getAnimations().length)).toBeGreaterThan(0);
    await page.emulateMedia({ reducedMotion: "reduce" });
    await page.waitForFunction(() => document.getAnimations().length === 0, undefined, { timeout: 1000 });
    await page.waitForFunction(() => document.documentElement.dataset["motion"] === "reduced", undefined, { timeout: 1000 });
    await page.close();
  });
});
