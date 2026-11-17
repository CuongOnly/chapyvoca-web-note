/**
 * @file 05-source/frontend/api-client/src/endpoints/admin/set-free-access.api.ts
 * @purpose Gọi POST /api/admin/free-access qua request() chung (kiểm Zod hai chiều, lỗi → Result)
 * @exports setFreeAccess
 * @reuses http/request, schemas (setFreeAccessContract)
 * @standards CC-05, ADR-0019 §7
 * @change openspec/changes/add-paywall
 */
import { setFreeAccessContract } from "@classplay/schemas";
import { request, type RequestInput, type RequestOptions } from "../../http/request";

/** POST /api/admin/free-access. */
export function setFreeAccess(input: RequestInput, options: RequestOptions = {}) {
  return request(setFreeAccessContract, input, options);
}
