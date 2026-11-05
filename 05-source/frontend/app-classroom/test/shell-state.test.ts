// @purpose Shell state defaults, validation of stored values, and round-trip through preferences.
// @standards CC-13, TS-03 (synthetic data only)
import { createMemoryPreferenceStore } from "@classplay/storage";
import { describe, expect, it } from "vitest";
import { loadShellState, saveShellState } from "../src/app/shell-state";

describe("shell state", () => {
  it("defaults to Vietnamese, g1-2, light, not quiet", async () => {
    expect(await loadShellState(createMemoryPreferenceStore())).toEqual({ locale: "vi", gradeBand: "g1-2", scheme: "light", quiet: false });
  });

  it("Preferences survive a reload", async () => {
    const prefs = createMemoryPreferenceStore();
    await saveShellState(prefs, { locale: "en", gradeBand: "g6-9", scheme: "dark", quiet: true });
    expect(await loadShellState(prefs)).toEqual({ locale: "en", gradeBand: "g6-9", scheme: "dark", quiet: true });
  });

  it("ignores corrupted stored values field by field", async () => {
    const prefs = createMemoryPreferenceStore({ locale: "fr", gradeBand: "g99", scheme: "neon", quiet: "yes" });
    expect(await loadShellState(prefs)).toEqual({ locale: "vi", gradeBand: "g1-2", scheme: "light", quiet: false });
  });
});
