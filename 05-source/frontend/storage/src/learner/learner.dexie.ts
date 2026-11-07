/**
 * @file 05-source/frontend/storage/src/learner/learner.dexie.ts
 * @purpose Kho người học trên IndexedDB (CSDL riêng `classplay-learner`, tách khỏi dữ liệu lớp): progress (khoá kind:itemId, chỉ mục kind), activity (++id, at; giữ tối đa MAX_ACTIVITY_ROWS dòng mới nhất), schedule (id, date); đọc lại luôn qua Zod (dòng hỏng bị bỏ), lỗi lưu trữ (đầy, bị chặn) → Result
 * @exports createDexieLearnerRepo
 * @reuses dexie, ports/learner-repo, learner/learner-common, validate (clampLimit)
 * @standards SEC-12 (IndexedDB, không localStorage, không S1), SEC-24 (Zod khi ghi và khi đọc), CC-05, CC-13, ADR-0015
 * @change openspec/changes/zh-learning
 */
import { ok, type ActivityRow, type LearnProgressRow, type Result, type ScheduleRow, type ValidationError } from "@classplay/schemas";
import { Dexie, type Table } from "dexie";
import { MAX_ACTIVITY_ROWS, type LearnerRepo } from "../ports/learner-repo";
import { clampLimit } from "../validate";
import { checkActivity, checkProgress, checkSchedule, progressKey, readActivity, readProgress, readSchedule, storageError, totalsOf, validRows } from "./learner-common";

interface Db { readonly progress: Table<LearnProgressRow, string>; readonly activity: Table<ActivityRow, number>; readonly schedule: Table<ScheduleRow, string> }

/** Lược đồ (thêm version mới ở cuối, không sửa version cũ). */
function openDb(name: string): Db {
  const dexie = new Dexie(name);
  dexie.version(1).stores({ progress: "key, kind", activity: "++id, at", schedule: "id, date" });
  return { progress: dexie.table("progress"), activity: dexie.table("activity"), schedule: dexie.table("schedule") };
}

/** Chạy một lần ghi; lỗi IndexedDB (đầy bộ nhớ, bị chặn) → Result lỗi thay vì ném. */
async function write(fn: () => Promise<unknown>): Promise<Result<void, ValidationError>> {
  try { await fn(); return ok(undefined); } catch { return storageError(); }
}

/** Thêm hoạt động rồi bỏ các dòng cũ nhất vượt trần. */
async function addActivity(db: Db, row: ActivityRow): Promise<void> {
  await db.activity.add(row);
  const extra = (await db.activity.count()) - MAX_ACTIVITY_ROWS;
  if (extra > 0) await db.activity.orderBy("at").limit(extra).delete();
}

/** Bỏ khoá phụ (id tự tăng) trước khi kiểm. */
const plain = (rows: readonly ActivityRow[]): unknown[] => rows.map(({ at, day, kind, detail, xp }) => ({ at, day, kind, detail, xp }));

/** Tạo kho IndexedDB. */
export function createDexieLearnerRepo(name = "classplay-learner"): LearnerRepo {
  const db = openDb(name);
  return {
    progressOf: async (kind) => new Map(validRows(await db.progress.where("kind").equals(kind).toArray(), readProgress).map((p) => [p.itemId, p.progress])),
    progressGet: async (kind, itemId) => {
      const row = await db.progress.get(progressKey(kind, itemId));
      const r = row ? readProgress(row) : null;
      return r?.ok ? r.value.progress : undefined;
    },
    saveProgress: async (kind, itemId, p) => {
      const r = checkProgress(kind, itemId, p);
      return r.ok ? write(() => db.progress.put(r.value)) : r;
    },
    logActivity: async (row) => {
      const r = checkActivity(row);
      return r.ok ? write(() => addActivity(db, r.value)) : r;
    },
    recentActivity: async (limit) => validRows(plain(await db.activity.orderBy("at").reverse().limit(clampLimit(limit)).toArray()), readActivity),
    totals: async () => totalsOf(validRows(await db.progress.toArray(), readProgress), validRows(plain(await db.activity.toArray()), readActivity)),
    schedule: async () => validRows(await db.schedule.orderBy("date").toArray(), readSchedule),
    saveSchedule: async (row) => {
      const r = checkSchedule(row);
      return r.ok ? write(() => db.schedule.put(r.value)) : r;
    },
    deleteSchedule: async (id) => { await db.schedule.delete(id); },
  };
}
