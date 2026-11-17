/**
 * @file 05-source/frontend/api-client/src/endpoints/billing/create-billing-order.api.ts
 * @purpose Gọi POST /api/billing/orders qua request() chung (kiểm Zod hai chiều, lỗi → Result)
 * @exports createBillingOrder
 * @reuses http/request, schemas (createBillingOrderContract)
 * @standards CC-05, ADR-0019
 * @change openspec/changes/add-paywall
 */
import { createBillingOrderContract } from "@classplay/schemas";
import { request, type RequestInput, type RequestOptions } from "../../http/request";

/** POST /api/billing/orders. */
export function createBillingOrder(input: RequestInput = {}, options: RequestOptions = {}) {
  return request(createBillingOrderContract, input, options);
}
