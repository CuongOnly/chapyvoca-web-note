/**
 * @file 05-source/frontend/storage/src/index.ts
 * @purpose Barrel: ports + implementations (preferences now; class/question/event repos follow in storage-local)
 * @exports PreferenceKey, PreferenceStore, createDexiePreferenceStore, createMemoryPreferenceStore
 * @reuses -
 * @standards TS-07 (public surface only), CC-01
 * @change openspec/changes/storage-local  (keep this header up to date as modules land)
 */
export type { PreferenceKey, PreferenceStore } from "./preferences/preferences";
export { createDexiePreferenceStore } from "./preferences/preferences.dexie";
export { createMemoryPreferenceStore } from "./preferences/preferences.memory";
