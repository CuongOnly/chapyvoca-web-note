/**
 * @file 05-source/frontend/api-client/src/endpoints/admin/get-admin-schools.api.ts
 * @purpose Gọi hành động `get-admin-schools` theo hợp đồng dùng chung (một file mỗi hành động)
 * @exports getAdminSchools
 * @reuses http/request, @classplay/schemas (getAdminSchoolsContract)
 * @standards CC-12, TS-03
 * @change openspec/changes/add-admin-console
 */
import { getAdminSchoolsContract } from "@classplay/schemas";
import { request, type RequestInput, type RequestOptions } from "../../http/request";

/** Gọi `get-admin-schools`. */
export function getAdminSchools(input: RequestInput = {}, options: RequestOptions = {}) {
  return request(getAdminSchoolsContract, input, options);
}
