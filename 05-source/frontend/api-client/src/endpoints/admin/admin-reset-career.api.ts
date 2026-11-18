/**
 * @file 05-source/frontend/api-client/src/endpoints/admin/admin-reset-career.api.ts
 * @purpose Gọi `admin-reset-career` (POST /api/admin/careers/reset)
 * @exports adminResetCareer
 * @reuses http/request
 * @standards ADR-0006
 * @change openspec/changes/add-career-content
 */
import { adminResetCareerContract } from "@classplay/schemas";
import { request, type RequestInput, type RequestOptions } from "../../http/request";

/** POST /api/admin/careers/reset. */
export function adminResetCareer(input: RequestInput = {}, options: RequestOptions = {}) {
  return request(adminResetCareerContract, input, options);
}
