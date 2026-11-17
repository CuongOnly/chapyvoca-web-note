/**
 * @file 05-source/frontend/api-client/src/endpoints/billing/get-my-access.api.ts
 * @purpose Gọi GET /api/billing/access qua request() chung (kiểm Zod hai chiều, lỗi → Result)
 * @exports getMyAccess
 * @reuses http/request, schemas (getMyAccessContract)
 * @standards CC-05, ADR-0019
 * @change openspec/changes/add-paywall
 */
import { getMyAccessContract } from "@classplay/schemas";
import { request, type RequestInput, type RequestOptions } from "../../http/request";

/** GET /api/billing/access. */
export function getMyAccess(input: RequestInput = {}, options: RequestOptions = {}) {
  return request(getMyAccessContract, input, options);
}
