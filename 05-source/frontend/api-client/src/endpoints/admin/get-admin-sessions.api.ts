/**
 * @file 05-source/frontend/api-client/src/endpoints/admin/get-admin-sessions.api.ts
 * @purpose Gọi GET /api/admin/sessions qua request() chung (kiểm Zod hai chiều, lỗi → Result)
 * @exports getAdminSessions
 * @reuses http/request, schemas (getAdminSessionsContract)
 * @standards CC-05
 * @change openspec/changes/add-admin-activity
 */
import { getAdminSessionsContract } from "@classplay/schemas";
import { request, type RequestInput, type RequestOptions } from "../../http/request";

/** GET /api/admin/sessions. */
export function getAdminSessions(input: RequestInput = {}, options: RequestOptions = {}) {
  return request(getAdminSessionsContract, input, options);
}
