// @purpose Spec ui-core/host-shell: the real Console route at every DEVICE-MATRIX viewport (MOB-01…05).
// @standards MOB-01, MOB-02, MOB-04, MOB-05, CC-13
import { chromium, type Browser } from "@playwright/test";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { serveDist, type DistServer } from "./serve-dist";
import { layoutProblems, VIEWPORTS } from "./viewports";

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

describe("Components work at every supported width", () => {
  it.each(VIEWPORTS)("Console at %s", async (_name, width, height, zoom) => {
    // bypassCSP only so the test can inject the 200 % text-size style; the app itself keeps its strict CSP.
    const page = await browser.newPage({ viewport: { width, height }, isMobile: true, hasTouch: true, bypassCSP: zoom > 1 });
    await page.goto(`${server.url}/console`);
    await page.getByTestId("console-ready").waitFor();
    if (zoom > 1) await page.addStyleTag({ content: `html{font-size:${String(16 * zoom)}px}` });
    expect(await layoutProblems(page)).toEqual([]);
    await page.close();
  });
});
