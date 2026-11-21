/**
 * @file 05-source/frontend/app-classroom/test/chapy-art.dom.test.ts
 * @purpose Hình Chapy nạp từ SVG không mang style inline vào trang (CSP style-src 'self' chặn → chân Chapy xoay sai tâm, console đầy cảnh báo): `style="transform-origin: …"` thành thuộc tính SVG, thẻ <style> bị bỏ; SVG có mã chạy bị từ chối
 * @exports -
 * @reuses features/delight/chapy-art
 * @standards CC-13, SEC-20 (CSP), rule 5
 * @change openspec/changes/add-mascot-studio
 */
import { afterEach, describe, expect, it, vi } from "vitest";
import { createChapyArt } from "../src/features/delight/chapy-art";

const svg = (body: string): string => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 240 230">${body}</svg>`;

afterEach(() => { vi.unstubAllGlobals(); });

describe("Chapy art (CSP-safe SVG import)", () => {
  it("turns inline style into SVG attributes and drops <style>", async () => {
    vi.stubGlobal("fetch", vi.fn(() => Promise.resolve(new Response(svg('<style>.a{fill:red}</style><g class="leg" style="transform-origin: 102px 158px; opacity: .5"><path d="M0 0"/></g>')))));
    const art = createChapyArt(false);
    expect(await art.show("walk")).toBe(true);
    const leg = art.svg.querySelector(".leg");
    expect(leg?.getAttribute("transform-origin")).toBe("102px 158px");
    expect(leg?.getAttribute("opacity")).toBe(".5");
    expect(art.svg.querySelector("[style]")).toBeNull();
    expect(art.svg.querySelector("style")).toBeNull();
  });

  it("refuses an SVG with script", async () => {
    vi.stubGlobal("fetch", vi.fn(() => Promise.resolve(new Response(svg("<script>alert(1)</script><g/>")))));
    expect(await createChapyArt(false).show("dance")).toBe(false);
  });
});
