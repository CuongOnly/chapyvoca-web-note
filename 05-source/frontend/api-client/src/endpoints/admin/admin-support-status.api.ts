/**
 * @file 05-source/frontend/api-client/src/endpoints/admin/admin-support-status.api.ts
 * @purpose Gọi POST /api/admin/support/:id/status qua request() chung (kiểm Zod hai chiều, lỗi → Result)
 * @exports adminSupportStatus
 * @reuses http/request, schemas (adminSupportStatusContract)
 * @standards CC-05, ADR-0018
 * @change openspec/changes/add-chapy-assistant
 */
import { adminSupportStatusContract } from "@classplay/schemas";
import { request, type RequestInput, type RequestOptions } from "../../http/request";

/** POST /api/admin/support/:id/status. */
export function adminSupportStatus(input: RequestInput, options: RequestOptions = {}) {
  return request(adminSupportStatusContract, input, options);
}
