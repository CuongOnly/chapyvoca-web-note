/**
 * @file 05-source/backend/server/src/modules/billing/get-billing-order/service.ts
 * @purpose Chạy `get-billing-order`: đọc đơn của chính học viên; không có → 404
 * @exports run
 * @reuses core/db/with-request, get-billing-order/db
 * @standards SEC-04, ADR-0019
 * @change openspec/changes/add-paywall
 */
import type { getBillingOrderContract } from "@classplay/schemas";
import type { AppDeps } from "../../../core/app/app-deps";
import type { AuthUser } from "../../../core/auth/auth-plugin";
import { withLearnerRequest } from "../../../core/db/with-request";
import { HttpError } from "../../../core/http/http-error";
import type { RouteInput } from "../../../core/http/route-from-contract";
import { query } from "./db";

const NOT_FOUND = 404;

/** Chạy `get-billing-order`. */
export async function run(input: RouteInput<typeof getBillingOrderContract>, deps: AppDeps, user: AuthUser) {
  const o = await withLearnerRequest(deps.pool, user.id, (tx) => query(tx, input.params.code));
  if (!o) throw new HttpError(NOT_FOUND, "error.notFound");
  return { code: o.code, status: o.status, amountVnd: o.amount_vnd, paidAt: o.paid_at ? o.paid_at.toISOString() : null };
}
