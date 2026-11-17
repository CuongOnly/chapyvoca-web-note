/**
 * @file 05-source/backend/server/src/modules/billing/get-billing-order/db.ts
 * @purpose Đọc đúng MỘT view report.my_billing_orders (CSDL lọc chính chủ). Không gì khác.
 * @exports query, Row
 * @reuses core/db/read-view
 * @standards SQL-09, CC-12, SEC-04
 * @change openspec/changes/add-paywall
 */
import { z } from "zod";
import { readView } from "../../../core/db/read-view";
import type { Tx } from "../../../core/db/with-request";

const row = z.object({ code: z.string(), status: z.enum(["pending", "paid"]), amount_vnd: z.coerce.number().int(), paid_at: z.coerce.date().nullable() });
/** Một đơn. */
export type Row = z.output<typeof row>;

/** Đơn của học viên theo mã (null = không có / không phải của mình). */
export async function query(tx: Tx, code: string): Promise<Row | null> {
  const rows = await readView(tx, "select code, status, amount_vnd, paid_at from report.my_billing_orders where code = $1 limit 1", [code], row);
  return rows.at(0) ?? null;
}
