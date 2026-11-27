/**
 * @file 05-source/backend/server/src/modules/billing/get-my-access/service.ts
 * @purpose Chạy `get-my-access`: còn hiệu lực = có khoảng đang chạy; ngày cuối + số ngày còn lại lấy từ khoảng kết thúc muộn nhất chưa hết (gồm khoảng nối tiếp chưa bắt đầu)
 * @exports run
 * @reuses core/db/with-request, get-my-access/db
 * @standards ADR-0019 §5, SEC-04
 * @change openspec/changes/add-paywall, openspec/changes/add-kept-levels
 */
import type { getMyAccessContract } from "@classplay/schemas";
import type { AppDeps } from "../../../core/app/app-deps";
import type { AuthUser } from "../../../core/auth/auth-plugin";
import { readEntitlement } from "../../../core/billing/entitlement";
import { saleOpenNow } from "../../../core/billing/sale-state";
import { withLearnerRequest } from "../../../core/db/with-request";
import type { RouteInput } from "../../../core/http/route-from-contract";
import { query } from "./db";

/** Chạy `get-my-access`. */
export async function run(_input: RouteInput<typeof getMyAccessContract>, deps: AppDeps, user: AuthUser) {
  const { rows, ent } = await withLearnerRequest(deps.pool, user.id, async (tx) => ({ rows: await query(tx), ent: await readEntitlement(tx) }));
  const saleOpen = await saleOpenNow(deps.pool); // chưa bán gói → mọi người được mở HSK 3+ (add-launch-access)
  const active = rows.some((r) => r.active);
  const last = active ? rows.find((r) => r.days_left > 0) : undefined; // khoảng còn hạn kết thúc muộn nhất (đang chạy hoặc nối tiếp)
  return {
    active, free: ent.free, unlocked: ent.unlocked || !saleOpen, firstPurchase: ent.firstPurchase, keptLevels: [...ent.keptLevels], lastDay: last?.last_day ?? null, daysLeft: last?.days_left ?? 0,
    periods: rows.map((r) => ({ plan: r.plan_code, source: r.source, startsAt: r.starts_at.toISOString(), lastDay: r.last_day, active: r.active })),
  };
}
