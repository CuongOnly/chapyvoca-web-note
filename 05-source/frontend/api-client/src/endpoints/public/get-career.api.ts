/**
 * @file 05-source/frontend/api-client/src/endpoints/public/get-career.api.ts
 * @purpose Gọi `get-career` (GET /api/public/careers/:id)
 * @exports getCareer
 * @reuses http/request
 * @standards ADR-0006
 * @change openspec/changes/add-career-content
 */
import { getCareerContract } from "@classplay/schemas";
import { request, type RequestInput, type RequestOptions } from "../../http/request";

/** GET /api/public/careers/:id. */
export function getCareer(input: RequestInput = {}, options: RequestOptions = {}) {
  return request(getCareerContract, input, options);
}
