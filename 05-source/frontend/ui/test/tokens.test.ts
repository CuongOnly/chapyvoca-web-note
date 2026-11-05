// @purpose tokens.ts mirrors contracts and DESIGN-SYSTEM rules (targets, intensities, motion scale).
// @standards CC-13, TS-03 (synthetic data only)
import { describe, expect, it } from "vitest";
import { THEME_IDS, tokens } from "../src/tokens/tokens";

describe("tokens", () => {
  it("one theme per contracts.GradeBand", () => {
    expect([...THEME_IDS].sort()).toEqual(["g1-2", "g10-11", "g3-5", "g6-9", "preschool"]);
  });
  it("touch targets: >= 56 px in class, >= 72 px for preschool and grades 1-2", () => {
    for (const id of THEME_IDS) expect(tokens.themes[id].targetPx).toBeGreaterThanOrEqual(56);
    expect(tokens.themes["preschool"].targetPx).toBeGreaterThanOrEqual(72);
    expect(tokens.themes["g1-2"].targetPx).toBeGreaterThanOrEqual(72);
  });
  it("young grades default to calm (DESIGN-SYSTEM §1)", () => {
    expect(tokens.themes["preschool"].intensity).toBe("calm");
    expect(tokens.themes["g1-2"].intensity).toBe("calm");
  });
  it("motion scale is ordered and matches DESIGN-SYSTEM §5", () => {
    expect(tokens.motion).toMatchObject({ instant: 80, quick: 160, base: 280, calm: 480, dramatic: 900 });
  });
  it("never uses ease-in curves for UI", () => {
    for (const v of Object.values(tokens.ease)) expect(v).not.toMatch(/^ease-in$/);
  });
});
