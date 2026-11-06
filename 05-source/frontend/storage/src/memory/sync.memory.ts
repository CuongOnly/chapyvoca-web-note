/**
 * @file 05-source/frontend/storage/src/memory/sync.memory.ts
 * @purpose SyncRepo trong bộ nhớ (test, chế độ không IndexedDB)
 * @exports memorySync
 * @reuses ports/sync-repo
 * @standards CC-04
 * @change openspec/changes/sync-v1
 */
import type { ClassLink, LessonLink, SyncRepo } from "../ports/sync-repo";

/** Tạo SyncRepo bộ nhớ. */
export function memorySync(): SyncRepo {
  const lessons = new Map<string, LessonLink>();
  const links = new Map<string, ClassLink>();
  return {
    recordLesson: (l) => { lessons.set(l.sessionId, l); return Promise.resolve(); },
    lessonOf: (id) => Promise.resolve(lessons.get(id)),
    linkOf: (id) => Promise.resolve(links.get(id)),
    saveLink: (l) => { links.set(l.classId, l); return Promise.resolve(); },
  };
}
