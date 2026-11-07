// @purpose Spec public-landing: real HTML without JS, CTA to /lop-hoc, no overflow 320–1440 px, reduced motion shows content.
// @standards MOB-01..05, SEO (ADR-0014), CC-13
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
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

describe("Landing explains the product without JavaScript", () => {
  it("Crawler without JavaScript", () => {
    const html = readFileSync(resolve(import.meta.dirname, "../../05-source/frontend/app-classroom/dist/index.html"), "utf8");
    expect(html).toMatch(/<h1[^>]*>[^<]*Chapy|<h1[^>]*>[^<]{10,}/);
    expect((html.match(/data-step=/g) ?? []).length).toBe(3);
    expect(html).toContain('href="/lop-hoc"');
    expect(html).toContain('<html lang="vi"');
  });

  it("sitemap lists the public pages", () => {
    const xml = readFileSync(resolve(import.meta.dirname, "../../05-source/frontend/app-classroom/dist/sitemap.xml"), "utf8");
    expect(xml).toContain("<loc>");
  });
});

describe("Landing is fast and accessible everywhere", () => {
  it.each([...VIEWPORTS, ["W1 1440x900", 1440, 900, 1] as const])("Smallest phone and the rest: %s", async (_n, width, height, zoom) => {
    const page = await browser.newPage({ viewport: { width, height }, isMobile: width < 1024, hasTouch: true, bypassCSP: zoom > 1 });
    await page.goto(`${server.url}/`);
    await page.getByTestId("landing-ready").waitFor();
    if (zoom > 1) await page.addStyleTag({ content: `html{font-size:${String(16 * zoom)}px}` });
    expect(await layoutProblems(page)).toEqual([]);
    await page.close();
  });

  it("reduced motion: every section is visible without scrolling animations", async () => {
    const page = await browser.newPage({ reducedMotion: "reduce" });
    await page.goto(`${server.url}/`);
    await page.getByTestId("landing-ready").waitFor();
    const hidden = await page.evaluate(() => [...document.querySelectorAll("[data-reveal]")].filter((el) => getComputedStyle(el).opacity !== "1").length);
    expect(hidden).toBe(0);
    await page.close();
  });

  it("CTA opens the classroom app", async () => {
    const page = await browser.newPage();
    await page.goto(`${server.url}/`);
    await page.getByTestId("cta-start").click();
    await page.getByTestId("classroom-ready").waitFor();
    expect(new URL(page.url()).pathname).toBe("/lop-hoc");
    await page.close();
  });
});

describe("Sunny home (ADR-0015)", () => {
  it("study board loads real packs, switches tabs, and links navigate without a reload", async () => {
    const page = await browser.newPage({ reducedMotion: "reduce" });
    await page.goto(`${server.url}/`);
    await page.getByTestId("landing-ready").waitFor();
    await page.locator(".hm-row:not(.hm-row--skel)").first().waitFor({ timeout: 10_000 });
    await page.getByTestId("board-tab-separable").click();
    await expect.poll(async () => page.locator(".hm-row .hm-hanzi").first().textContent(), { timeout: 10_000 }).toBe("上班");
    expect(await page.getByTestId("board-tab-separable").getAttribute("aria-selected")).toBe("true");
    await page.evaluate(() => { document.body.dataset["marker"] = "1"; }); // còn nguyên nếu không tải lại trang
    await page.locator(".sf-link", { hasText: "Sơ đồ trang" }).first().click();
    await page.getByTestId("sitemap-ready").waitFor();
    expect(new URL(page.url()).pathname).toBe("/so-do-trang");
    expect(await page.evaluate(() => document.body.dataset["marker"])).toBe("1"); // không tải lại trang
    await page.close();
  });
});
