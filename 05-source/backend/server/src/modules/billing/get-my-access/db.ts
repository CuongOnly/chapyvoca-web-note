/**
 * @file 05-source/backend/server/src/modules/billing/get-my-access/db.ts
 * @purpose Đọc đúng MỘT view report.my_access (CSDL lọc chính chủ, bỏ khoảng đã thu hồi). Không gì khác.
 * @exports query, Row
 * @reuses core/db/read-view
 * @standards SQL-09, CC-12, SEC-04
 * @change openspec/changes/add-paywall
 */
import { z } from "zod";
import { readView } from "../../../core/db/read-view";
import type { Tx } from "../../../core/db/with-request";

const row = z.object({ plan_code: z.string().nullable(), source: z.enum(["purchase", "grant"]), starts_at: z.coerce.date(), last_day: z.string(), active: z.boolean(), days_left: z.coerce.number().int() });
/** Một khoảng dùng. */
export type Row = z.output<typeof row>;

/** Các khoảng dùng của học viên, mới nhất trước. */
export function query(tx: Tx): Promise<Row[]> {
  return readView(tx, "select plan_code, source, starts_at, last_day, active, days_left from report.my_access order by last_day desc limit 200", [], row);
}
