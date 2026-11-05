// @purpose Spec ui-core: Console primitives at the DEVICE-MATRIX viewports (MOB-01…05) and quiet mode resolving motion to ≤ 1 ms.
// @standards MOB-01, MOB-02, MOB-04, MOB-05, CC-13
import { resolve } from "node:path";
import { pathToFileURL } from "node:url";
import { chromium, type Browser } from "@playwright/test";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { layoutProblems, VIEWPORTS } from "./viewports";

const PAGE = pathToFileURL(resolve(import.meta.dirname, "../../05-source/frontend/ui/demo/console-kit.html")).href;

let browser: Browser;
beforeAll(async () => {
  browser = await chromium.launch();
});
afterAll(async () => {
  await browser.close();
});

describe("Components work at every supported width", () => {
  it.each(VIEWPORTS)("Smallest phone and the rest: %s", async (_name, width, height, zoom) => {
    const page = await browser.newPage({ viewport: { width, height }, isMobile: true, hasTouch: true });
    await page.goto(PAGE);
    if (zoom > 1) await page.addStyleTag({ content: `html{font-size:${String(16 * zoom)}px}` });
    expect(await layoutProblems(page)).toEqual([]);
    await page.close();
  });
});

describe("Quiet and reduced motion always win", () => {
  it("Teacher turns on quiet mode (computed motion vars ≤ 1 ms)", async () => {
    const page = await browser.newPage();
    await page.goto(PAGE);
    const durations = await page.evaluate(() => {
      document.documentElement.dataset["intensity"] = "hype";
      document.documentElement.dataset["motion"] = "reduced";
      const cs = getComputedStyle(document.documentElement);
      return ["instant", "quick", "base", "calm", "dramatic"].map((k) => cs.getPropertyValue(`--motion-${k}`).trim());
    });
    expect(durations).toEqual(["1ms", "1ms", "1ms", "1ms", "1ms"]);
    await page.close();
  });

  it("OS prefers-reduced-motion", async () => {
    const page = await browser.newPage({ reducedMotion: "reduce" });
    await page.goto(PAGE);
    const base = await page.evaluate(() => getComputedStyle(document.documentElement).getPropertyValue("--motion-base").trim());
    expect(base).toBe("1ms");
    await page.close();
  });
});
