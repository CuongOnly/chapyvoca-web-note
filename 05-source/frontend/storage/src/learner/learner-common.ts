/**
 * @file 05-source/frontend/storage/src/learner/learner-common.ts
 * @purpose Phần dùng chung của hai bản kho người học: kiểm Zod khi ghi (tiến độ/hoạt động/lịch), khoá "kind:itemId", gộp tổng (XP, đã thuộc, đã ôn, ngày có học)
 * @exports progressKey, checkProgress, checkActivity, checkSchedule, totalsOf, storageError, validRows, readProgress, readActivity, readSchedule
 * @reuses schemas (parseWith, learner schemas), domain (SrsProgress), ports/learner-repo (LearnerTotals)
 * @standards SEC-24, CC-01 (không lặp giữa memory/Dexie)
 * @change openspec/changes/zh-learning
 */
import type { SrsProgress } from "@classplay/domain";
import {
  err, activitySchema, learnProgressSchema, parseWith, scheduleSchema,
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

/** Tổng từ các dòng. */
export function totalsOf(progress: Iterable<LearnProgressRow>, activity: Iterable<ActivityRow>): LearnerTotals {
  let memorized = 0;
  let reviewed = 0;
  for (const p of progress) {
    if (p.progress.status === "memorized") memorized += 1;
    if (p.progress.reviews > 0) reviewed += 1;
  }
  let xp = 0;
  const days = new Set<string>();
  for (const a of activity) { xp += a.xp; days.add(a.day); }
  return { xp, memorized, reviewed, days: [...days].sort() };
}
