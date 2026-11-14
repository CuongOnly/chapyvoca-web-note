/**
 * @file 05-source/frontend/api-client/src/endpoints/admin/get-admin-users.api.ts
 * @purpose Gọi GET /api/admin/users qua request() chung (kiểm Zod hai chiều, lỗi → Result)
 * @exports getAdminUsers
 * @reuses http/request, schemas (getAdminUsersContract)
 * @standards CC-05
 * @change openspec/changes/add-admin-activity
 */
import { getAdminUsersContract } from "@classplay/schemas";
import { request, type RequestInput, type RequestOptions } from "../../http/request";

/** GET /api/admin/users. */
export function getAdminUsers(input: RequestInput = {}, options: RequestOptions = {}) {
  return request(getAdminUsersContract, input, options);
}
