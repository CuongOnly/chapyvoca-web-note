/**
 * @file 05-source/frontend/storage/src/learner/learner-common.ts
 * @purpose Phần dùng chung của hai bản kho người học: kiểm Zod khi ghi (tiến độ/hoạt động/lịch), khoá "kind:itemId", gộp tổng (XP, đã thuộc, đã ôn, ngày có học)
 * @exports progressKey, checkProgress, checkActivity, checkSchedule, totalsOf, Rollup, EMPTY_ROLLUP, rollIn, storageError, validRows, readProgress, readActivity, readSchedule
 * @reuses schemas (parseWith, learner schemas), domain (SrsProgress), ports/learner-repo (LearnerTotals)
 * @standards SEC-24, CC-01 (không lặp giữa memory/Dexie)
 * @change openspec/changes/zh-learning
 */
import type { SrsProgress } from "@classplay/domain";
import {
  err, activitySchema, MAX_ACTIVITY_XP, learnProgressSchema, parseWith, scheduleSchema,
  type ActivityRow, type LearnKind, type LearnProgressRow, type Result, type ScheduleRow, type ValidationError,
} from "@classplay/schemas";
import type { LearnerTotals } from "../ports/learner-repo";

/** Khoá của một mục. */
export const progressKey = (kind: LearnKind, itemId: number): string => `${kind}:${String(itemId)}`;

/** Dòng tiến độ đã kiểm. */
export function checkProgress(kind: LearnKind, itemId: number, progress: SrsProgress): Result<LearnProgressRow, ValidationError> {
  return parseWith(learnProgressSchema, { key: progressKey(kind, itemId), kind, itemId, progress });
}

/** Dòng hoạt động đã kiểm. */
export const checkActivity = (row: ActivityRow): Result<ActivityRow, ValidationError> => parseWith(activitySchema, row);

/** Mục lịch đã kiểm. */
export const checkSchedule = (row: ScheduleRow): Result<ScheduleRow, ValidationError> => parseWith(scheduleSchema, row);

/** Lỗi lưu trữ (đầy bộ nhớ, CSDL bị chặn) dưới dạng Result. */
export const storageError = (): Result<never, ValidationError> => err({ errorKey: "error.validation", issues: [{ path: "", code: "storage_failed" }] });

/** Giữ các dòng đọc lại còn đúng hình dạng (dữ liệu cũ/sửa tay bị bỏ). */
export function validRows<T>(rows: readonly unknown[], parse: (x: unknown) => Result<T, ValidationError>): T[] {
  return rows.flatMap((r) => { const p = parse(r); return p.ok ? [p.value] : []; });
}

/** Parse một dòng tiến độ / hoạt động / lịch đọc từ CSDL. */
export const readProgress = (x: unknown): Result<LearnProgressRow, ValidationError> => parseWith(learnProgressSchema, x);
/** Như trên. */
export const readActivity = (x: unknown): Result<ActivityRow, ValidationError> => parseWith(activitySchema, x);
/** Như trên. */
export const readSchedule = (x: unknown): Result<ScheduleRow, ValidationError> => parseWith(scheduleSchema, x);

/** Phần đã gộp của các dòng hoạt động cũ bị cắt bỏ (XP + ngày không bao giờ giảm — ALG-10 snapshot). */
export interface Rollup { readonly key: "rollup"; readonly xp: number; readonly days: readonly string[] }
/** Gộp rỗng. */
export const EMPTY_ROLLUP: Rollup = { key: "rollup", xp: 0, days: [] };
const DAY = /^\d{4}-\d{2}-\d{2}$/;

/** Gộp thêm các dòng sắp bị cắt. */
export function rollIn(r: Rollup, rows: readonly ActivityRow[]): Rollup {
  const days = new Set(r.days);
  let xp = r.xp;
  for (const a of rows) { xp += a.xp; days.add(a.day); }
  return { key: "rollup", xp, days: [...days].sort() };
}

const isObj = (x: unknown): x is Record<string, unknown> => typeof x === "object" && x !== null;

/** Kiểm nhanh (không Zod) đúng các trường dùng để tính tổng — đọc cả bảng phải rẻ. */
function progressBits(x: unknown): { readonly memorized: boolean; readonly reviewed: boolean; readonly learned: boolean } | null {
  const p = isObj(x) ? x["progress"] : null;
  if (!isObj(p) || typeof p["status"] !== "string" || typeof p["reviews"] !== "number") return null;
  const correct = typeof p["correct"] === "number" ? p["correct"] : p["status"] === "learning" || p["status"] === "memorized" ? 1 : 0; // đã học = đúng ≥ 1 lần (dữ liệu cũ: theo trạng thái)
  return { memorized: p["status"] === "memorized", reviewed: p["reviews"] > 0, learned: correct > 0 };
}

/** Như trên cho một dòng hoạt động. */
function activityBits(x: unknown): { readonly xp: number; readonly day: string } | null {
  if (!isObj(x) || typeof x["xp"] !== "number" || typeof x["day"] !== "string") return null;
  const xp = x["xp"];
  return Number.isFinite(xp) && xp >= 0 && xp <= MAX_ACTIVITY_XP && DAY.test(x["day"]) ? { xp, day: x["day"] } : null;
}

/** Tổng = phần đã gộp + các dòng còn lại (dòng hỏng bị bỏ qua). */
export function totalsOf(progress: Iterable<unknown>, activity: Iterable<unknown>, rollup: Rollup = EMPTY_ROLLUP): LearnerTotals {
  const n = { memorized: 0, reviewed: 0, learned: 0 };
  for (const row of progress) {
    const b = progressBits(row);
    if (!b) continue;
    n.memorized += Number(b.memorized);
    n.reviewed += Number(b.reviewed);
    n.learned += Number(b.learned);
  }
  const { memorized, reviewed, learned } = n;
  let xp = rollup.xp;
  const days = new Set(rollup.days);
  for (const row of activity) { const a = activityBits(row); if (a) { xp += a.xp; days.add(a.day); } }
  return { xp, memorized, reviewed, learned, days: [...days].sort() };
}
