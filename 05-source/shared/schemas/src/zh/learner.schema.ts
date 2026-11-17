/**
 * @file 05-source/shared/schemas/src/zh/learner.schema.ts
 * @purpose Dữ liệu người tự học trên máy (IndexedDB): tiến độ SRS của từng mục, nhật ký hoạt động (XP chỉ cộng), lịch học theo ngày — strict + giới hạn độ dài; KHÔNG chứa S1 (không tài khoản, email, mật khẩu)
 * @exports LEARN_KINDS, LearnKind, srsProgressSchema, learnProgressSchema, LearnProgressRow, activitySchema, ActivityRow, scheduleSchema, ScheduleRow, MAX_ACTIVITY_XP
 * @reuses zod
 * @standards SEC-24 (Zod ở mọi ranh giới ghi), rule 6 (XP ≥ 0), ADR-0015
 * @change openspec/changes/zh-learning
 */
import { z } from "zod";

/** Loại mục học. */
export const LEARN_KINDS = ["vocab", "sentence", "grammar", "reading"] as const;
/** Một loại mục học. */
export type LearnKind = (typeof LEARN_KINDS)[number];
/** XP tối đa của một dòng hoạt động. */
export const MAX_ACTIVITY_XP = 1000;

const ms = z.number().int().nonnegative();
/** "YYYY-MM-DD" là ngày có thật (không 2026-13-45). */
const dayKey = z.string().regex(/^\d{4}-\d{2}-\d{2}$/).refine((d) => {
  const t = Date.parse(`${d}T00:00:00Z`);
  return Number.isFinite(t) && new Date(t).toISOString().startsWith(d);
}, "invalid_date");

/** Tiến độ SRS (khớp domain SrsProgress). */
export const srsProgressSchema = z.object({
  status: z.enum(["new", "learning", "memorized", "needs_review"]),
  reviews: z.number().int().nonnegative().max(1_000_000),
  intervalDays: z.number().int().nonnegative().max(3650),
  lastAt: ms.nullable(),
  dueAt: ms.nullable(),
  flagged: z.boolean(),
  correct: z.number().int().nonnegative().max(1_000_000).exactOptional(), // số lần trả lời đúng (dữ liệu cũ: thiếu)
}).strict();

/** Một dòng tiến độ: khoá "kind:itemId". */
export const learnProgressSchema = z.object({
  key: z.string().regex(/^(vocab|sentence|grammar|reading):[0-9]{1,9}$/),
  kind: z.enum(LEARN_KINDS),
  itemId: z.number().int().nonnegative(),
  progress: srsProgressSchema,
}).strict().refine((r) => r.key === `${r.kind}:${String(r.itemId)}`, "key_mismatch");

/** Một dòng hoạt động (ôn tập, trò chơi, lịch, đọc). */
export const activitySchema = z.object({
  at: ms,
  day: dayKey,
  kind: z.enum(["review", "game", "schedule", "reading", "speaking"]),
  detail: z.string().max(200),
  xp: z.number().int().min(0).max(MAX_ACTIVITY_XP),
}).strict();

/** Một mục lịch học. */
export const scheduleSchema = z.object({
  id: z.string().regex(/^[a-z0-9-]{1,40}$/),
  date: dayKey,
  plan: z.string().trim().min(1).max(300),
  done: z.boolean(),
  /** Đã cộng XP cho lần hoàn thành đầu (bật/tắt lại không cộng thêm). */
  awarded: z.boolean(),
}).strict();

/** Kiểu đã kiểm. */
export type LearnProgressRow = z.output<typeof learnProgressSchema>;
/** Kiểu đã kiểm. */
export type ActivityRow = z.output<typeof activitySchema>;
/** Kiểu đã kiểm. */
export type ScheduleRow = z.output<typeof scheduleSchema>;
