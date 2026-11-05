// @purpose Preferences persist in IndexedDB (Dexie) and behave the same as the memory store.
// @standards CC-13, TS-03 (synthetic data only)
import "fake-indexeddb/auto";
import { describe, expect, it } from "vitest";
import { createDexiePreferenceStore, createMemoryPreferenceStore, type PreferenceStore } from "../src/index";

const stores: readonly [string, () => PreferenceStore][] = [
  ["memory", () => createMemoryPreferenceStore()],
  ["dexie", () => createDexiePreferenceStore(`prefs-${String(Math.random())}`)],
];

describe.each(stores)("PreferenceStore (%s)", (_name, make) => {
  it("returns undefined for unknown keys and round-trips values", async () => {
    const s = make();
    expect(await s.get("locale")).toBeUndefined();
    await s.set("locale", "en");
    await s.set("quiet", true);
    expect(await s.get("locale")).toBe("en");
    expect(await s.get("quiet")).toBe(true);
  });
});

describe("Preferences survive a reload", () => {
  it("a second Dexie store on the same database reads the saved values", async () => {
    const name = `prefs-reload-${String(Math.random())}`;
    await createDexiePreferenceStore(name).set("gradeBand", "g6-9");
    expect(await createDexiePreferenceStore(name).get("gradeBand")).toBe("g6-9");
  });
});
