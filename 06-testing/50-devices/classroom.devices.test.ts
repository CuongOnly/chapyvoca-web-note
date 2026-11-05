// @purpose Spec single-page-classroom + ui-core: the classroom page at every DEVICE-MATRIX viewport (MOB-01…05).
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
  it.each(VIEWPORTS)("Classroom at %s", async (_name, width, height, zoom) => {
    const page = await browser.newPage({ viewport: { width, height }, isMobile: true, hasTouch: true, bypassCSP: zoom > 1 });
    await page.goto(`${server.url}/lop-hoc`);
    await page.getByTestId("classroom-ready").waitFor();
    if (zoom > 1) await page.addStyleTag({ content: `html{font-size:${String(16 * zoom)}px}` });
    expect(await layoutProblems(page)).toEqual([]);
    await page.close();
  });
});
