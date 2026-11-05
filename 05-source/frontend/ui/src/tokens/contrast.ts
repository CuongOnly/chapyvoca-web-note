/**
 * @file 05-source/frontend/ui/src/tokens/contrast.ts
 * @purpose WCAG 2.x contrast ratio of two #RRGGBB colours (token tests, admin theme settings later)
 * @exports contrastRatio
 * @reuses -
 * @standards TS-08 (exact formula), CC-01
 * @change openspec/changes/ui-core
 */

/** sRGB channel (0–255) → linear light. */
function linear(channel: number): number {
  const c = channel / 255;
  return c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
}

/** Relative luminance of #RRGGBB (throws on malformed input: tokens are trusted build data). */
function luminance(hex: string): number {
  const m = /^#([0-9a-f]{2})([0-9a-f]{2})([0-9a-f]{2})$/i.exec(hex);
  if (!m) throw new Error(`not a #RRGGBB colour: ${hex}`);
  const [r, g, b] = [m[1], m[2], m[3]].map((h) => linear(parseInt(h ?? "0", 16)));
  return 0.2126 * (r ?? 0) + 0.7152 * (g ?? 0) + 0.0722 * (b ?? 0);
}

/** WCAG relative-luminance contrast ratio of two #RRGGBB colours (1…21). */
export function contrastRatio(fg: string, bg: string): number {
  const [hi, lo] = [luminance(fg), luminance(bg)].sort((a, b) => b - a);
  return ((hi ?? 0) + 0.05) / ((lo ?? 0) + 0.05);
}
