/**
 * @file 05-source/backend/server/src/modules/admin/get-support-ratings/db.ts
 * @purpose Đọc report.support_rating_stats
 * @exports query
 * @reuses core/db/read-view
 * @standards SQL-06
 * @change openspec/changes/add-support-rating
 */
import { z } from "zod";
import { readView } from "../../../core/db/read-view";
import type { Tx } from "../../../core/db/with-request";

const n = z.coerce.number().int();
const row = z.object({ rated_7d: n, helpful_7d: n, rated_all: n, helpful_all: n, answers_7d: n, needs_review: n });

/** Một dòng số liệu (null khi không phải quản trị). */
export async function query(tx: Tx): Promise<z.output<typeof row> | null> {
  return (await readView(tx, "select rated_7d, helpful_7d, rated_all, helpful_all, answers_7d, needs_review from report.support_rating_stats limit 1", [], row)).at(0) ?? null;
}
