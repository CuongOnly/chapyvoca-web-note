/**
 * @file 05-source/frontend/api-client/src/endpoints/admin/get-admin-career.api.ts
 * @purpose Gọi `get-admin-career` (GET /api/admin/careers/:id)
 * @exports getAdminCareer
 * @reuses http/request
 * @standards ADR-0006
 * @change openspec/changes/add-career-content
 */
import { getAdminCareerContract } from "@classplay/schemas";
import { request, type RequestInput, type RequestOptions } from "../../http/request";

/** GET /api/admin/careers/:id. */
export function getAdminCareer(input: RequestInput = {}, options: RequestOptions = {}) {
  return request(getAdminCareerContract, input, options);
}
