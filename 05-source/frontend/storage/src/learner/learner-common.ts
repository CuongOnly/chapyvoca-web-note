/**
 * @file 05-source/frontend/storage/src/learner/learner-common.ts
 * @purpose Phần dùng chung của hai bản kho người học: kiểm Zod khi ghi (tiến độ/hoạt động/lịch), khoá "kind:itemId", gộp tổng (XP, đã thuộc, đã ôn, ngày có học)
 * @exports progressKey, checkProgress, checkActivity, checkSchedule, totalsOf
 * @reuses schemas (parseWith, learner schemas), domain (SrsProgress), ports/learner-repo (LearnerTotals)
 * @standards SEC-24, CC-01 (không lặp giữa memory/Dexie)
 * @change openspec/changes/zh-learning
 */
import type { SrsProgress } from "@classplay/domain";
import {
  activitySchema, learnProgressSchema, parseWith, scheduleSchema,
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
