/**
 * @file 05-source/frontend/api-client/src/endpoints/admin/admin-create-school.api.ts
 * @purpose Gọi hành động `admin-create-school` theo hợp đồng dùng chung (một file mỗi hành động)
 * @exports adminCreateSchool
 * @reuses http/request, @classplay/schemas (adminCreateSchoolContract)
 * @standards CC-12, TS-03
 * @change openspec/changes/add-admin-console
 */
import { adminCreateSchoolContract } from "@classplay/schemas";
import { request, type RequestInput, type RequestOptions } from "../../http/request";

/** Gọi `admin-create-school`. */
export function adminCreateSchool(input: RequestInput = {}, options: RequestOptions = {}) {
  return request(adminCreateSchoolContract, input, options);
}
