/**
 * @file 05-source/frontend/storage/src/preferences/preferences.memory.ts
 * @purpose In-memory PreferenceStore (tests, demos)
 * @exports createMemoryPreferenceStore
 * @reuses preferences.ts
 * @standards CC-04
 * @change openspec/changes/host-shell
 */
import type { PreferenceKey, PreferenceStore } from "./preferences";

/** Memory store; `initial` may hold any (even invalid) values to test validation. */
export function createMemoryPreferenceStore(initial: Readonly<Record<string, unknown>> = {}): PreferenceStore {
  const data = new Map<string, unknown>(Object.entries(initial));
  return {
    get: (key: PreferenceKey) => Promise.resolve(data.get(key)),
    set: (key, value) => {
      data.set(key, value);
      return Promise.resolve();
    },
  };
}
