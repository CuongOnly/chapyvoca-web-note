/**
 * @file 05-source/backend/server/src/modules/public/get-zh-pack/db.ts
 * @purpose Đọc quyền mở khoá của học viên cho một cấp (report.my_entitlement qua core/billing/entitlement): gói còn hạn / miễn phí, hoặc cấp đã giữ vĩnh viễn
 * @exports query
 * @reuses core/billing/entitlement
 * @standards ADR-0006 (chỉ report.*)
 * @change openspec/changes/add-paywall, openspec/changes/add-kept-levels
 */
import { readEntitlement } from "../../../core/billing/entitlement";
import type { Tx } from "../../../core/db/with-request";

/** Học viên mở được đủ gói của cấp (của tệp) chưa: gói còn hạn / miễn phí, hoặc cấp đã giữ vĩnh viễn (add-kept-levels). */
export async function query(tx: Tx, level: string | null): Promise<boolean> {
  const ent = await readEntitlement(tx);
  return ent.unlocked || (level !== null && ent.keptLevels.some((k) => k === level));
}
