/**
 * @file 05-source/frontend/storage/src/dexie/sync.dexie.ts
 * @purpose SyncRepo trên IndexedDB (bảng lessons + links của CSDL classplay-data, version 2)
 * @exports dexieSync
 * @reuses dexie/db, ports/sync-repo
 * @standards CC-04, SEC-12
 * @change openspec/changes/sync-v1
 */
import type { ClassLink, LessonLink, SyncRepo } from "../ports/sync-repo";
import type { DataDb } from "./db";

/** Tạo SyncRepo trên Dexie. */
export function dexieSync(db: DataDb): SyncRepo {
  return {
    async recordLesson(l: LessonLink) { await db.lessons.put(l); },
    lessonOf: (id) => db.lessons.get(id),
    linkOf: (id) => db.links.get(id),
    async saveLink(l: ClassLink) { await db.links.put(l); },
  };
}
