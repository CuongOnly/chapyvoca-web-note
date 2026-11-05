// @purpose Spec ui-core "Quiet and reduced motion always win": applyTheme writes the right data attributes.
// @standards CC-13, TS-03 (synthetic data only)
import { describe, expect, it } from "vitest";
import { applyTheme, defaultIntensity, prefersReducedMotion } from "../src/themes/theme";

describe("Quiet and reduced motion always win", () => {
  it("Teacher turns on quiet mode", () => {
    const root = document.createElement("div");
    applyTheme(root, { gradeBand: "g6-9", intensity: "hype", quiet: true });
    expect(root.dataset["theme"]).toBe("g6-9");
    expect(root.dataset["intensity"]).toBe("hype");
    expect(root.dataset["motion"]).toBe("reduced");
  });

  it("OS reduced motion also wins", () => {
    const root = document.createElement("div");
    applyTheme(root, { gradeBand: "g3-5", reducedMotion: true });
    expect(root.dataset["motion"]).toBe("reduced");
  });

  it("defaults: band intensity, light scheme, full motion", () => {
    const root = document.createElement("div");
    applyTheme(root, { gradeBand: "g1-2" });
    expect(root.dataset).toMatchObject({ theme: "g1-2", intensity: "calm", scheme: "light", motion: "full" });
    expect(defaultIntensity("g10-11")).toBe("normal");
  });

  it("prefersReducedMotion is false without matchMedia", () => {
    expect(prefersReducedMotion({})).toBe(false);
  });
});
