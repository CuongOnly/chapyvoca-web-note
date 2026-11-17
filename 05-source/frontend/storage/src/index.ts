/**
 * @file 05-source/frontend/storage/src/index.ts
 * @purpose Barrel: cổng + cài đặt (tuỳ chọn giao diện; kho lớp/sự kiện/câu hỏi memory + Dexie; sao lưu lớp)
 * @exports PreferenceKey, PreferenceStore, createDexiePreferenceStore, createMemoryPreferenceStore, ClassRepo, EventKey, EventRepo, QuestionRepo, Repos,
 *          ClassLink, LessonLink, SyncRepo, createMemoryRepos, createDb, DataDb, createDexieRepos, exportClass, importClass, ImportError, ImportOptions, BACKUP_MAX_BYTES, MAX_BATCH, AssetRepo, createDexieAssetRepo, createMemoryAssetRepo
 * @reuses -
 * @standards TS-07 (chỉ bề mặt công khai), CC-01
 * @change openspec/changes/storage-local
 */
export type { PreferenceKey, PreferenceStore } from "./preferences/preferences";
export { createDexiePreferenceStore } from "./preferences/preferences.dexie";
export { createMemoryPreferenceStore } from "./preferences/preferences.memory";
export type { ClassRepo } from "./ports/class-repo";
export type { EventKey, EventRepo } from "./ports/event-repo";
export type { QuestionRepo } from "./ports/question-repo";
export type { Repos } from "./ports/repos";
export type { ClassLink, LessonLink, SyncRepo } from "./ports/sync-repo";
export { createMemoryRepos } from "./memory/repos.memory";
export { createDb } from "./dexie/db";
export type { DataDb } from "./dexie/db";
export { createDexieRepos } from "./dexie/repos.dexie";
export { BACKUP_MAX_BYTES, exportClass, importClass } from "./backup/export-import";
export type { ImportError, ImportOptions } from "./backup/export-import";
export { MAX_BATCH } from "./validate";
export { MAX_ACTIVITY_ROWS } from "./ports/learner-repo";
export type { LearnerRepo, LearnerTotals } from "./ports/learner-repo";
export { createMemoryLearnerRepo } from "./learner/learner.memory";
export { createDexieLearnerRepo } from "./learner/learner.dexie";
export { ASSET_MAX_BYTES, ASSET_TYPES, checkAsset, type AssetError, type AssetRepo } from "./ports/asset-repo";
export { createDexieAssetRepo } from "./dexie/assets.dexie";
export { createMemoryAssetRepo } from "./memory/assets.memory";
