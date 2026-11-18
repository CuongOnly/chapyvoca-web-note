/**
 * @file 05-source/frontend/storage/src/memory/repos.memory.ts
 * @purpose Cài đặt trong bộ nhớ cho mọi cổng (test, demo); trả bản sao để người gọi không sửa được kho
 * @exports createMemoryRepos
 * @reuses ports/*, validate, domain (compareEvents), schemas
 * @standards CC-04, SEC-12
 * @change openspec/changes/storage-local
 */
import { memorySync } from "./sync.memory";
import type { Question } from "@classplay/contracts";
import { compareEvents } from "@classplay/domain";
import { classRecordSchema, eventSchema, ok, parseWith, questionSchema, type ClassEvent, type ClassRecord } from "@classplay/schemas";
import type { ClassRepo } from "../ports/class-repo";
import type { EventRepo } from "../ports/event-repo";
import type { QuestionRepo } from "../ports/question-repo";
import type { Repos } from "../ports/repos";
import { capped, clampLimit, keyText, parseAll, summarize } from "../validate";

const copy = <T>(v: T): T => structuredClone(v);

/** Kho lớp trong bộ nhớ. */
function memoryClasses(): ClassRepo {
  const rows = new Map<string, ClassRecord>();
  return {
    list: () => Promise.resolve([...rows.values()].map(summarize).sort((a, b) => b.updatedAt - a.updatedAt)),
    get: (id) => Promise.resolve(rows.has(id) ? copy(rows.get(id)) : undefined),
    save(record) {
      const r = parseWith(classRecordSchema, record);
      if (r.ok) rows.set(r.value.id, copy(r.value));
      return Promise.resolve(r);
    },
    remove(id) { rows.delete(id); return Promise.resolve(); },
  };
}

/** Kho sự kiện trong bộ nhớ (Map giữ thứ tự chèn = thứ tự ghi). */
function memoryEvents(): EventRepo {
  const rows = new Map<string, { readonly event: ClassEvent; synced: boolean }>();
  return {
    append(events) {
      const r = parseAll((x) => parseWith(eventSchema, x), capped(events));
      if (!r.ok) return Promise.resolve(r);
      const fresh = r.value.filter((e) => !rows.has(keyText(e)));
      for (const e of fresh) rows.set(keyText(e), { event: copy(e), synced: false });
      return Promise.resolve(ok(fresh.length));
    },
    listBySession: (sessionId) => Promise.resolve([...rows.values()].map((x) => x.event).filter((e) => e.sessionId === sessionId).sort(compareEvents).map(copy)),
    unsynced: (limit) => Promise.resolve([...rows.values()].filter((x) => !x.synced).map((x) => copy(x.event)).slice(0, clampLimit(limit))),
    markSynced(keys) {
      for (const k of keys) { const row = rows.get(keyText(k)); if (row) row.synced = true; }
      return Promise.resolve();
    },
  };
}

/** Kho câu hỏi trong bộ nhớ. */
function memoryQuestions(): QuestionRepo {
  const rows = new Map<string, Question>();
  return {
    putMany(questions) {
      const r = parseAll((x) => parseWith(questionSchema, x), capped(questions));
      if (!r.ok) return Promise.resolve(r);
      for (const q of r.value) rows.set(q.id, copy(q));
      return Promise.resolve(ok(r.value.length));
    },
    get: (id) => Promise.resolve(rows.has(id) ? copy(rows.get(id)) : undefined),
    list: () => Promise.resolve([...rows.values()].map(copy)),
    remove: (ids) => Promise.resolve(ids.filter((id) => rows.delete(id)).length),
  };
}

/** Bộ kho trong bộ nhớ, rỗng. */
export function createMemoryRepos(): Repos {
  return { classes: memoryClasses(), events: memoryEvents(), questions: memoryQuestions(), sync: memorySync() };
}
