// @purpose Spec ui-core "Text is readable from the back of the class": WCAG contrast of every theme.
// @standards CC-13, TS-03 (synthetic data only)
import { describe, expect, it } from "vitest";
import { contrastRatio } from "../src/tokens/contrast";
import { THEME_IDS, tokens } from "../src/tokens/tokens";

describe("contrastRatio", () => {
  it("matches WCAG reference values", () => {
    expect(contrastRatio("#000000", "#FFFFFF")).toBeCloseTo(21, 5);
    expect(contrastRatio("#777777", "#777777")).toBe(1);
    expect(contrastRatio("#767676", "#FFFFFF")).toBeCloseTo(4.54, 2);
  });
});

describe("Text is readable from the back of the class", () => {
  const schemes = [...THEME_IDS.map((id) => [id, tokens.themes[id].color] as const), ["dark", tokens.dark] as const];
  it.each(schemes)("Contrast of every theme: %s", (_id, c) => {
    expect(contrastRatio(c["on-surface"], c.surface)).toBeGreaterThanOrEqual(7);
    expect(contrastRatio(c["on-surface"], c["surface-raised"])).toBeGreaterThanOrEqual(7);
    expect(contrastRatio(c["on-primary"], c.primary)).toBeGreaterThanOrEqual(4.5);
    expect(contrastRatio(c["on-accent"], c.accent)).toBeGreaterThanOrEqual(4.5);
    for (const role of ["muted", "success", "warn", "danger", "focus"] as const) {
      expect(contrastRatio(c[role], c.surface), role).toBeGreaterThanOrEqual(4.5);
      expect(contrastRatio(c[role], c["surface-raised"]), `${role} on raised`).toBeGreaterThanOrEqual(4.5);
    }
  });
  it.each(schemes)("Brand colours, never plain white: %s", (_id, c) => {
    expect(c.surface.toUpperCase()).not.toBe("#FFFFFF");
    expect(c["surface-raised"].toUpperCase()).not.toBe("#FFFFFF");
  });
});
