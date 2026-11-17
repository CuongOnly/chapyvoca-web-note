/**
 * @file 05-source/backend/server/src/modules/billing/get-billing-plans/service.ts
 * @purpose Chạy `get-billing-plans`: đọc gói trong giao dịch công khai, đổi tên trường sang camelCase
 * @exports run
 * @reuses core/db/with-request, get-billing-plans/db
 * @standards ADR-0006, ADR-0019 §1
 * @change openspec/changes/add-paywall
 */
import type { getBillingPlansContract } from "@classplay/schemas";
import type { AppDeps } from "../../../core/app/app-deps";
import { withPublicRequest } from "../../../core/db/with-request";
import type { RouteInput } from "../../../core/http/route-from-contract";
import { query } from "./db";

/** Chạy `get-billing-plans`. */
export async function run(_input: RouteInput<typeof getBillingPlansContract>, deps: AppDeps) {
  const rows = await withPublicRequest(deps.pool, (tx) => query(tx));
  return { plans: rows.map((r) => ({ code: r.code, months: r.months, priceVnd: r.price_vnd, listPriceVnd: r.list_price_vnd, perMonthVnd: r.per_month_vnd, firstPriceVnd: r.first_price_vnd })) };
}
