/**
 * @file 05-source/frontend/storage/src/dexie/repos.dexie.ts
 * @purpose Cài đặt Dexie cho mọi cổng: ghi trong transaction (tất-cả-hoặc-không), sự kiện idempotent theo [deviceId+seq]
 * @exports createDexieRepos
 * @reuses dexie/db, ports/*, validate, domain (compareEvents), schemas
 * @standards CC-04, SEC-12, ALG-09
 * @change openspec/changes/storage-local
 */
import { compareEvents } from "@classplay/domain";
import { classRecordSchema, eventSchema, ok, parseWith, questionSchema } from "@classplay/schemas";
import { Dexie } from "dexie";
import { dexieSync } from "./sync.dexie";
import type { ClassRepo } from "../ports/class-repo";
import type { EventKey, EventRepo } from "../ports/event-repo";
import type { QuestionRepo } from "../ports/question-repo";
import type { Repos } from "../ports/repos";
import { capped, clampLimit, keyText, parseAll, summarize } from "../validate";
import type { DataDb, EventRow } from "./db";

/** Khoá chính [deviceId, seq] của bảng events. */
const primaryKey = (k: EventKey): [string, number] => [k.deviceId, k.seq];

/** Kho lớp trên IndexedDB. */
function dexieClasses(db: DataDb): ClassRepo {
  return {
    list: async () => (await db.classes.orderBy("updatedAt").reverse().toArray()).map(summarize),
    get: (id) => db.classes.get(id),
    async save(record) {
      const r = parseWith(classRecordSchema, record);
      if (r.ok) await db.classes.put(r.value);
      return r;
    },
    remove: (id) => db.classes.delete(id),
  };
}

/** Kho sự kiện trên IndexedDB. */
function dexieEvents(db: DataDb): EventRepo {
  return {
    async append(events) {
      const r = parseAll((x) => parseWith(eventSchema, x), capped(events));
      if (!r.ok) return r;
      const added = await db.dexie.transaction("rw", db.events, async () => {
        const existing = await db.events.bulkGet(r.value.map(primaryKey));
        const last = await db.events.orderBy("order").last(); // max order trên MỌI dòng (kể cả đã đồng bộ)
        let order = (last?.order ?? 0) + 1;
        const seen = new Set<string>();
        const rows: EventRow[] = [];
        for (const [i, e] of r.value.entries()) {
          const k = keyText(e);
          if (existing.at(i) !== undefined || seen.has(k)) continue;
          seen.add(k);
          rows.push({ deviceId: e.deviceId, seq: e.seq, sessionId: e.sessionId, synced: 0, order: order++, event: e });
        }
        await db.events.bulkAdd(rows);
        return rows.length;
      });
      return ok(added);
    },
    listBySession: async (sessionId) => (await db.events.where("sessionId").equals(sessionId).toArray()).map((x) => x.event).sort(compareEvents),
    unsynced: async (limit) => (await db.events.where("[synced+order]").between([0, Dexie.minKey], [0, Dexie.maxKey]).limit(clampLimit(limit)).toArray()).map((x) => x.event),
    async markSynced(keys) {
      await db.events.bulkUpdate(keys.map((k) => ({ key: primaryKey(k), changes: { synced: 1 } })));
    },
  };
}

/** Kho câu hỏi trên IndexedDB. */
function dexieQuestions(db: DataDb): QuestionRepo {
  return {
    async putMany(questions) {
      const r = parseAll((x) => parseWith(questionSchema, x), capped(questions));
      if (!r.ok) return r;
      await db.questions.bulkPut([...r.value]);
      return ok(r.value.length);
    },
    get: (id) => db.questions.get(id),
    list: () => db.questions.toArray(),
    async remove(ids) {
      const had = (await db.questions.bulkGet([...ids])).filter((q) => q !== undefined).length;
      await db.questions.bulkDelete([...ids]);
      return had;
    },
  };
}

/** Bộ kho trên CSDL `db`. */
export function createDexieRepos(db: DataDb): Repos {
  return { classes: dexieClasses(db), events: dexieEvents(db), questions: dexieQuestions(db), sync: dexieSync(db) };
}
