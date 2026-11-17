/**
 * @file 05-source/backend/server/src/modules/billing/create-billing-order/db.ts
 * @purpose Gọi đúng MỘT api.create_billing_order qua core/db/call-function. Không gì khác.
 * @exports query, Created
 * @reuses core/db/call-function
 * @standards SQL-09, CC-12
 * @change openspec/changes/add-paywall
 */
import { z } from "zod";
import { callFunction } from "../../../core/db/call-function";
import type { Tx } from "../../../core/db/with-request";

const created = z.object({ code: z.string(), plan: z.string(), months: z.number().int(), amountVnd: z.number().int(), payBy: z.string() });
/** Đơn CSDL trả về. */
export type Created = z.output<typeof created>;

/** Tạo (hoặc dùng lại) đơn chờ cho gói. */
export function query(tx: Tx, plan: string): Promise<Created> {
  return callFunction(tx, "select api.create_billing_order($1) as v", [plan], created);
}
