/**
 * @file 05-source/backend/server/src/core/billing/entitlement.ts
 * @purpose Đọc quyền dùng nội dung trả phí của học viên trong giao dịch đang mở (report.my_entitlement): miễn phí, gói còn hạn, mở khoá, còn giá lần mua đầu, các cấp đã giữ vĩnh viễn (add-kept-levels) — dùng chung cho get-my-access và get-zh-pack
 * @exports Entitlement, NO_ENTITLEMENT, readEntitlement
 * @reuses core/db/read-view
 * @standards SEC-04 (máy chủ quyết định), ADR-0006 (chỉ report.*), ADR-0019 §5
 * @change openspec/changes/add-paywall, openspec/changes/add-kept-levels
 */
import { z } from "zod";
import { readView } from "../db/read-view";
import type { Tx } from "../db/with-request";

const KEPT = z.enum(["3", "4", "5", "6", "7-9"]);
const row = z.object({ free: z.boolean(), active: z.boolean(), unlocked: z.boolean(), first_purchase: z.boolean(), kept_levels: z.array(KEPT).max(KEPT.options.length) });

/** Quyền dùng. */
export interface Entitlement { readonly free: boolean; readonly active: boolean; readonly unlocked: boolean; readonly firstPurchase: boolean; readonly keptLevels: readonly z.output<typeof KEPT>[] }

/** Khách / không đọc được: chưa mở khoá. */
export const NO_ENTITLEMENT: Entitlement = { free: false, active: false, unlocked: false, firstPurchase: true, keptLevels: [] };

/** Quyền dùng của học viên trong `tx` (đã begin_learner_request). */
export async function readEntitlement(tx: Tx): Promise<Entitlement> {
  const r = (await readView(tx, "select free, active, unlocked, first_purchase, kept_levels from report.my_entitlement limit 1", [], row)).at(0);
  return r ? { free: r.free, active: r.active, unlocked: r.unlocked, firstPurchase: r.first_purchase, keptLevels: r.kept_levels } : NO_ENTITLEMENT;
}
