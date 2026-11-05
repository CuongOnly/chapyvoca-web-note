/**
 * @file 05-source/frontend/storage/src/preferences/preferences.dexie.ts
 * @purpose IndexedDB (Dexie) PreferenceStore: one small table, key → value
 * @exports createDexiePreferenceStore
 * @reuses preferences.ts
 * @standards SEC-12 (IndexedDB, not localStorage), CC-04
 * @change openspec/changes/host-shell
 */
import { Dexie } from "dexie";
import type { PreferenceKey, PreferenceStore } from "./preferences";

interface PreferenceRow {
  readonly key: PreferenceKey;
  readonly value: string | boolean;
}

/** Dexie-backed store in database `dbName` (default "classplay-prefs"); survives reloads. */
export function createDexiePreferenceStore(dbName = "classplay-prefs"): PreferenceStore {
  const db = new Dexie(dbName);
  db.version(1).stores({ prefs: "key" });
  const prefs = db.table<PreferenceRow, PreferenceKey>("prefs");
  return {
    async get(key) {
      return (await prefs.get(key))?.value;
    },
    async set(key, value) {
      await prefs.put({ key, value });
    },
  };
}
