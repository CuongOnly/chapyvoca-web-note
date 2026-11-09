/**
 * @file 05-source/frontend/api-client/src/endpoints/admin/get-admin-support-thread.api.ts
 * @purpose Gọi GET /api/admin/support/:id qua request() chung (kiểm Zod hai chiều, lỗi → Result)
 * @exports getAdminSupportThread
 * @reuses http/request, schemas (getAdminSupportThreadContract)
 * @standards CC-05, ADR-0018
 * @change openspec/changes/add-chapy-assistant
 */
import { getAdminSupportThreadContract } from "@classplay/schemas";
import { request, type RequestInput, type RequestOptions } from "../../http/request";

/** GET /api/admin/support/:id. */
export function getAdminSupportThread(input: RequestInput, options: RequestOptions = {}) {
  return request(getAdminSupportThreadContract, input, options);
}
