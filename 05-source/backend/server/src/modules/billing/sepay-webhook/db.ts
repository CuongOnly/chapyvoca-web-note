/**
 * @file 05-source/backend/server/src/modules/billing/sepay-webhook/db.ts
 * @purpose Gọi đúng MỘT api.record_bank_transaction qua core/db/call-function. Không gì khác.
 * @exports query, OUTCOMES
 * @reuses core/db/call-function
 * @standards SQL-09, CC-12
 * @change openspec/changes/add-paywall
 */
import type { SepayTransaction } from "@classplay/schemas";
import { z } from "zod";
import { callFunction } from "../../../core/db/call-function";
import type { Tx } from "../../../core/db/with-request";

/** Kết quả CSDL trả về cho một giao dịch. */
export const OUTCOMES = ["matched", "overpaid", "underpaid", "unmatched", "already_paid", "outgoing", "duplicate", "gift"] as const; // gift = tặng Chapy bó cỏ (mã CG…, add-launch-access)

/** Ghi một giao dịch SePay (idempotent theo id) và khớp đơn. */
export function query(tx: Tx, t: SepayTransaction): Promise<(typeof OUTCOMES)[number]> {
  return callFunction(tx, "select api.record_bank_transaction($1, $2::jsonb) as v", ["sepay", JSON.stringify(t)], z.enum(OUTCOMES));
}
