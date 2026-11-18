/**
 * @file 05-source/frontend/api-client/src/endpoints/admin/get-admin-careers.api.ts
 * @purpose Gọi `get-admin-careers` (GET /api/admin/careers)
 * @exports getAdminCareers
 * @reuses http/request
 * @standards ADR-0006
 * @change openspec/changes/add-career-content
 */
import { getAdminCareersContract } from "@classplay/schemas";
import { request, type RequestInput, type RequestOptions } from "../../http/request";

/** GET /api/admin/careers. */
export function getAdminCareers(input: RequestInput = {}, options: RequestOptions = {}) {
  return request(getAdminCareersContract, input, options);
}
