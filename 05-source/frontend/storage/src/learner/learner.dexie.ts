/**
 * @file 05-source/frontend/storage/src/learner/learner.dexie.ts
 * @purpose Kho người học trên IndexedDB (CSDL riêng `classplay-learner`, tách khỏi dữ liệu lớp): progress (khoá kind:itemId, chỉ mục kind), activity (++id, at), schedule (id, date)
 * @exports createDexieLearnerRepo
 * @reuses dexie, ports/learner-repo, learner/learner-common, validate (clampLimit)
 * @standards SEC-12 (IndexedDB, không localStorage, không S1), CC-13, ADR-0015
 * @change openspec/changes/zh-learning
 */
import { ok, type ActivityRow, type LearnProgressRow, type ScheduleRow } from "@classplay/schemas";
import { Dexie, type Table } from "dexie";
import type { LearnerRepo } from "../ports/learner-repo";
import { clampLimit } from "../validate";
import { checkActivity, checkProgress, checkSchedule, totalsOf } from "./learner-common";

/** Lược đồ (thêm version mới ở cuối, không sửa version cũ). */
function openDb(name: string): { readonly progress: Table<LearnProgressRow, string>; readonly activity: Table<ActivityRow, number>; readonly schedule: Table<ScheduleRow, string> } {
  const dexie = new Dexie(name);
  dexie.version(1).stores({ progress: "key, kind", activity: "++id, at", schedule: "id, date" });
  return { progress: dexie.table("progress"), activity: dexie.table("activity"), schedule: dexie.table("schedule") };
}

/** Tạo kho IndexedDB. */
export function createDexieLearnerRepo(name = "classplay-learner"): LearnerRepo {
  const db = openDb(name);
  return {
    progressOf: async (kind) => new Map((await db.progress.where("kind").equals(kind).toArray()).map((p) => [p.itemId, p.progress])),
    saveProgress: async (kind, itemId, p) => {
      const r = checkProgress(kind, itemId, p);
      if (!r.ok) return r;
      await db.progress.put(r.value);
      return ok(undefined);
    },
    logActivity: async (row) => {
      const r = checkActivity(row);
      if (!r.ok) return r;
      await db.activity.add(r.value);
      return ok(undefined);
    },
    recentActivity: async (limit) => (await db.activity.orderBy("at").reverse().limit(clampLimit(limit)).toArray()).map(({ at, day, kind, detail, xp }) => ({ at, day, kind, detail, xp })),
    totals: async () => totalsOf(await db.progress.toArray(), await db.activity.toArray()),
    schedule: () => db.schedule.orderBy("date").toArray(),
    saveSchedule: async (row) => {
      const r = checkSchedule(row);
      if (!r.ok) return r;
      await db.schedule.put(r.value);
      return ok(undefined);
    },
    deleteSchedule: async (id) => { await db.schedule.delete(id); },
  };
}
