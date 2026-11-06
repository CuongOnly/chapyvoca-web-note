/**
 * @file 05-source/frontend/api-client/src/endpoints/admin/admin-reissue-enrollment.api.ts
 * @purpose Gọi hành động `admin-reissue-enrollment` theo hợp đồng dùng chung (một file mỗi hành động)
 * @exports adminReissueEnrollment
 * @reuses http/request, @classplay/schemas (adminReissueEnrollmentContract)
 * @standards CC-12, TS-03
 * @change openspec/changes/add-admin-console
 */
import { adminReissueEnrollmentContract } from "@classplay/schemas";
import { request, type RequestInput, type RequestOptions } from "../../http/request";

/** Gọi `admin-reissue-enrollment`. */
export function adminReissueEnrollment(input: RequestInput = {}, options: RequestOptions = {}) {
  return request(adminReissueEnrollmentContract, input, options);
}
