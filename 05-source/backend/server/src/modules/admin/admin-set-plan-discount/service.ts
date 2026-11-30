/**
 * @file 05-source/backend/server/src/modules/admin/admin-set-plan-discount/service.ts
 * @purpose Quản trị đặt % giảm cho một gói: CSDL kiểm quyền, tính giá, ghi nhật ký trong một giao dịch; trả giá mới
 * @exports run
 * @reuses core/db/with-request, ./db
 * @standards SEC-04, ADR-0019
 * @change openspec/changes/admin-configure-plan-discounts
 */
import type { adminSetPlanDiscountContract } from "@classplay/schemas";
import type { AppDeps } from "../../../core/app/app-deps";
import type { AuthUser } from "../../../core/auth/auth-plugin";
import { withAdminRequest } from "../../../core/db/with-request";
import type { RouteInput } from "../../../core/http/route-from-contract";
import { query } from "./db";

/** Đặt % giảm. */
export async function run(input: RouteInput<typeof adminSetPlanDiscountContract>, deps: AppDeps, user: AuthUser) {
  const priceVnd = await withAdminRequest(deps.pool, user.id, (tx) => query(tx, input.body.code, input.body.discountPercent));
  return { code: input.body.code, priceVnd };
}
