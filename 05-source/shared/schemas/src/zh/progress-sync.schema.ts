/**
 * @file 05-source/shared/schemas/src/zh/progress-sync.schema.ts
 * @purpose Một dòng tiến độ học gửi lên / kéo về tài khoản (add-progress-sync): loại + mã mục + SRS (khớp srsProgressSchema, số lần đúng bắt buộc trên dây)
 * @exports progressSyncRowSchema, ProgressSyncRow, PROGRESS_SYNC_BATCH, PROGRESS_PULL_PAGE
 * @reuses zod, zh/learner.schema
 * @standards SEC-24, ADR-0017 (không S1)
 * @change openspec/changes/add-progress-sync
 */
import { z } from "zod";
import { LEARN_KINDS } from "./learner.schema";

/** Số dòng tối đa mỗi lô gửi (khớp api.learner_save_progress). */
export const PROGRESS_SYNC_BATCH = 500;
/** Số dòng mỗi trang kéo về. */
export const PROGRESS_PULL_PAGE = 2000;

const count = z.number().int().nonnegative().max(1_000_000);
const ms = z.number().int().nonnegative().nullable();

/** Một dòng tiến độ trên dây. */
export const progressSyncRowSchema = z.object({
  kind: z.enum(LEARN_KINDS),
  id: z.number().int().nonnegative().max(999_999_999),
  status: z.enum(["new", "learning", "memorized", "needs_review"]),
  reviews: count,
  correct: count,
  intervalDays: z.number().int().nonnegative().max(3650),
  lastAt: ms,
  dueAt: ms,
  flagged: z.boolean(),
}).strict();
/** Một dòng tiến độ trên dây. */
export type ProgressSyncRow = z.infer<typeof progressSyncRowSchema>;
