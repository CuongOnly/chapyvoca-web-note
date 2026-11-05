// @purpose Spec ui-core: Console primitives at the DEVICE-MATRIX viewports (MOB-01…05) and quiet mode resolving motion to ≤ 1 ms.
// @standards MOB-01, MOB-02, MOB-04, MOB-05, CC-13
import { resolve } from "node:path";
import { pathToFileURL } from "node:url";
import { chromium, type Browser, type Page } from "@playwright/test";
import { afterAll, beforeAll, describe, expect, it } from "vitest";

const PAGE = pathToFileURL(resolve(import.meta.dirname, "../../05-source/frontend/ui/demo/console-kit.html")).href;

/** [name, width, height, text zoom] — DEVICE-MATRIX D01–D12 (D12 keyboard is covered by host-shell forms). */
const VIEWPORTS: readonly (readonly [string, number, number, number])[] = [
  ["D01 320x568", 320, 568, 1], ["D02 360x780", 360, 780, 1], ["D03 375x667", 375, 667, 1], ["D04 393x852", 393, 852, 1],
  ["D05 412x915", 412, 915, 1], ["D06 440x956", 440, 956, 1], ["D07 412x1000", 412, 1000, 1], ["D08 673x841", 673, 841, 1],
  ["D09 768x1024", 768, 1024, 1], ["D09b 1024x768", 1024, 768, 1], ["D10 852x393", 852, 393, 1], ["D10b 568x320", 568, 320, 1],
  ["D11 360x780 @200%", 360, 780, 2], ["D11b 320x568 @200%", 320, 568, 2],
];

let browser: Browser;
beforeAll(async () => {
  browser = await chromium.launch();
});
afterAll(async () => {
  await browser.close();
});

/** Overflow and touch-target problems on the current page. */
async function layoutProblems(page: Page): Promise<string[]> {
  return page.evaluate(() => {
    const out: string[] = [];
    if (document.documentElement.scrollWidth > innerWidth + 1) out.push("horizontal scroll");
    for (const el of document.querySelectorAll<HTMLElement>("button, a, [role=button], input, select")) {
      const b = el.getBoundingClientRect();
      const label = el.id || (el.textContent ?? "").trim().slice(0, 16);
      if (b.width < 47.5 || b.height < 47.5) out.push(`small ${label} ${String(Math.round(b.width))}x${String(Math.round(b.height))}`);
      if (b.right > innerWidth + 1 || b.left < -1) out.push(`off-screen ${label}`);
    }
    return out;
  });
}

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
