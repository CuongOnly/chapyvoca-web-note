/**
 * @file 05-source/frontend/api-client/src/endpoints/admin/admin-set-plan-discount.api.ts
 * @purpose Gọi POST /api/admin/billing-plans/discount qua request() chung (kiểm Zod hai chiều, lỗi → Result)
 * @exports adminSetPlanDiscount
 * @reuses http/request, schemas (adminSetPlanDiscountContract)
 * @standards CC-05, ADR-0019
 * @change openspec/changes/admin-configure-plan-discounts
 */
import { adminSetPlanDiscountContract } from "@classplay/schemas";
import { request, type RequestInput, type RequestOptions } from "../../http/request";

/** POST /api/admin/billing-plans/discount. */
export function adminSetPlanDiscount(input: RequestInput, options: RequestOptions = {}) {
  return request(adminSetPlanDiscountContract, input, options);
}
