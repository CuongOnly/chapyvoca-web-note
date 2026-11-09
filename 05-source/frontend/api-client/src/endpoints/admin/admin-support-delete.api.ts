/**
 * @file 05-source/frontend/api-client/src/endpoints/admin/admin-support-delete.api.ts
 * @purpose Gọi POST /api/admin/support/:id/delete qua request() chung (kiểm Zod hai chiều, lỗi → Result)
 * @exports adminSupportDelete
 * @reuses http/request, schemas (adminSupportDeleteContract)
 * @standards CC-05, ADR-0018
 * @change openspec/changes/add-chapy-assistant
 */
import { adminSupportDeleteContract } from "@classplay/schemas";
import { request, type RequestInput, type RequestOptions } from "../../http/request";

/** POST /api/admin/support/:id/delete. */
export function adminSupportDelete(input: RequestInput, options: RequestOptions = {}) {
  return request(adminSupportDeleteContract, input, options);
}
