/**
 * @file 05-source/backend/server/src/modules/public/get-zh-pack/db.ts
 * @purpose Đọc quyền mở khoá của học viên (report.my_entitlement qua core/billing/entitlement)
 * @exports query
 * @reuses core/billing/entitlement
 * @standards ADR-0006 (chỉ report.*)
 * @change openspec/changes/add-paywall
 */
import { readEntitlement } from "../../../core/billing/entitlement";
import type { Tx } from "../../../core/db/with-request";

/** Học viên đã mở khoá nội dung trả phí chưa. */
export async function query(tx: Tx): Promise<boolean> {
  return (await readEntitlement(tx)).unlocked;
}
