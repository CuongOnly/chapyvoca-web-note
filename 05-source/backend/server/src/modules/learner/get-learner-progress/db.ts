/**
 * @file 05-source/backend/server/src/modules/learner/get-learner-progress/db.ts
 * @purpose Đọc report.my_progress theo khoá (loại, mã mục) sau mốc — trang cố định, không offset
 * @exports query
 * @reuses core/db/read-view
 * @standards SQL-07, SEC-04 (view chỉ trả dòng của chính chủ)
 * @change openspec/changes/add-progress-sync
 */
import { LEARN_KINDS, PROGRESS_PULL_PAGE, type LearnKind, type ProgressSyncRow } from "@classplay/schemas";
import { z } from "zod";
import { readView } from "../../../core/db/read-view";
import type { Tx } from "../../../core/db/with-request";

const ms = z.coerce.number().int().nonnegative().nullable();
const row = z.object({
  kind: z.enum(LEARN_KINDS), item_id: z.coerce.number().int(), status: z.enum(["new", "learning", "memorized", "needs_review"]),
  reviews: z.coerce.number().int(), correct: z.coerce.number().int(), interval_days: z.coerce.number().int(),
  last_at: ms, due_at: ms, flagged: z.boolean(),
});

/** Một trang tiến độ (đọc dư 1 dòng để biết còn trang sau). */
export async function query(tx: Tx, afterKind: LearnKind, afterId: number): Promise<{ rows: ProgressSyncRow[]; more: boolean }> {
  const got = await readView(tx, "select kind, item_id, status, reviews, correct, interval_days, last_at, due_at, flagged from report.my_progress where kind > $1 or (kind = $1 and item_id > $2) order by kind, item_id limit 2001", [afterKind, afterId], row);
  const rows = got.slice(0, PROGRESS_PULL_PAGE).map((r) => ({ kind: r.kind, id: r.item_id, status: r.status, reviews: r.reviews, correct: r.correct, intervalDays: r.interval_days, lastAt: r.last_at, dueAt: r.due_at, flagged: r.flagged }));
  return { rows, more: got.length > PROGRESS_PULL_PAGE };
}
