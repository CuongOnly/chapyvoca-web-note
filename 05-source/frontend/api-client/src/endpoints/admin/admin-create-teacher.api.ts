/**
 * @file 05-source/frontend/api-client/src/endpoints/admin/admin-create-teacher.api.ts
 * @purpose Gọi hành động `admin-create-teacher` theo hợp đồng dùng chung (một file mỗi hành động)
 * @exports adminCreateTeacher
 * @reuses http/request, @classplay/schemas (adminCreateTeacherContract)
 * @standards CC-12, TS-03
 * @change openspec/changes/add-admin-console
 */
import { adminCreateTeacherContract } from "@classplay/schemas";
import { request, type RequestInput, type RequestOptions } from "../../http/request";

/** Gọi `admin-create-teacher`. */
export function adminCreateTeacher(input: RequestInput = {}, options: RequestOptions = {}) {
  return request(adminCreateTeacherContract, input, options);
}
