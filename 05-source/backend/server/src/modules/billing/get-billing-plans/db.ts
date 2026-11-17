/**
 * @file 05-source/backend/server/src/modules/billing/get-billing-plans/db.ts
 * @purpose Đọc đúng MỘT view report.billing_plans. Không gì khác.
 * @exports query, Row
 * @reuses core/db/read-view
 * @standards SQL-09, CC-12
 * @change openspec/changes/add-paywall
 */
import { z } from "zod";
import { readView } from "../../../core/db/read-view";
import type { Tx } from "../../../core/db/with-request";

const row = z.object({ code: z.string(), months: z.coerce.number().int(), price_vnd: z.coerce.number().int(), list_price_vnd: z.coerce.number().int(), per_month_vnd: z.coerce.number().int(), first_price_vnd: z.coerce.number().int().nullable() });
/** Một dòng gói. */
export type Row = z.output<typeof row>;

/** Các gói đang bán, theo thứ tự hiển thị. */
export function query(tx: Tx): Promise<Row[]> {
  return readView(tx, "select code, months, price_vnd, list_price_vnd, per_month_vnd, first_price_vnd from report.billing_plans order by sort limit 20", [], row);
}
