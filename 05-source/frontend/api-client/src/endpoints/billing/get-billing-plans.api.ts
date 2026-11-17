/**
 * @file 05-source/frontend/api-client/src/endpoints/billing/get-billing-plans.api.ts
 * @purpose Gọi GET /api/billing/plans qua request() chung (kiểm Zod hai chiều, lỗi → Result)
 * @exports getBillingPlans
 * @reuses http/request, schemas (getBillingPlansContract)
 * @standards CC-05, ADR-0019
 * @change openspec/changes/add-paywall
 */
import { getBillingPlansContract } from "@classplay/schemas";
import { request, type RequestInput, type RequestOptions } from "../../http/request";

/** GET /api/billing/plans. */
export function getBillingPlans(input: RequestInput = {}, options: RequestOptions = {}) {
  return request(getBillingPlansContract, input, options);
}
