/**
 * @file 05-source/frontend/api-client/src/endpoints/billing/get-billing-order.api.ts
 * @purpose Gọi GET /api/billing/orders/:code qua request() chung (kiểm Zod hai chiều, lỗi → Result)
 * @exports getBillingOrder
 * @reuses http/request, schemas (getBillingOrderContract)
 * @standards CC-05, ADR-0019
 * @change openspec/changes/add-paywall
 */
import { getBillingOrderContract } from "@classplay/schemas";
import { request, type RequestInput, type RequestOptions } from "../../http/request";

/** GET /api/billing/orders/:code. */
export function getBillingOrder(input: RequestInput = {}, options: RequestOptions = {}) {
  return request(getBillingOrderContract, input, options);
}
