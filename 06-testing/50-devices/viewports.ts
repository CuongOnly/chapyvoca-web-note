// @purpose DEVICE-MATRIX viewports (D01–D11) + the layout check every device test uses (MOB-01…05); single source for device tests.
// @exports VIEWPORTS, Viewport, layoutProblems
// @standards MOB-01, MOB-02, MOB-04, MOB-05
import type { Page } from "@playwright/test";

/** [name, width, height, text zoom]. */
export type Viewport = readonly [string, number, number, number];

/** DEVICE-MATRIX D01–D11 (D12 keyboard-open is covered by form tests). */
export const VIEWPORTS: readonly Viewport[] = [
  ["D01 320x568", 320, 568, 1], ["D02 360x780", 360, 780, 1], ["D03 375x667", 375, 667, 1], ["D04 393x852", 393, 852, 1],
  ["D05 412x915", 412, 915, 1], ["D06 440x956", 440, 956, 1], ["D07 412x1000", 412, 1000, 1], ["D08 673x841", 673, 841, 1],
  ["D09 768x1024", 768, 1024, 1], ["D09b 1024x768", 1024, 768, 1], ["D10 852x393", 852, 393, 1], ["D10b 568x320", 568, 320, 1],
  ["D11 360x780 @200%", 360, 780, 2], ["D11b 320x568 @200%", 320, 568, 2],
];

/** Horizontal overflow, targets under 48×48 and controls outside the viewport on the current page. */
export async function layoutProblems(page: Page): Promise<string[]> {
  // isMobile: trình duyệt nới layout viewport theo nội dung tràn → so với độ rộng thiết bị thật, không chỉ innerWidth
  const deviceWidth = page.viewportSize()?.width ?? Number.POSITIVE_INFINITY;
  return page.evaluate((device) => {
    const out: string[] = [];
    if (document.documentElement.scrollWidth > Math.min(innerWidth, device) + 1) out.push("horizontal scroll");
    for (const el of document.querySelectorAll<HTMLElement>("button, a, [role=button], input, select")) {
      if (el.getClientRects().length === 0) continue; // not rendered (display:none) → not a touch target
      const b = el.getBoundingClientRect();
      const label = el.id || el.textContent.trim().slice(0, 16);
      if (b.width < 47.5 || b.height < 47.5) out.push(`small ${label} ${String(Math.round(b.width))}x${String(Math.round(b.height))}`);
      if (b.right > innerWidth + 1 || b.left < -1) out.push(`off-screen ${label}`);
    }
    return out;
  }, deviceWidth);
}
