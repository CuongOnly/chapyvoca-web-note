/**
 * @file 05-source/frontend/api-client/src/endpoints/public/get-careers.api.ts
 * @purpose Gọi `get-careers` (GET /api/public/careers)
 * @exports getCareers
 * @reuses http/request
 * @standards ADR-0006
 * @change openspec/changes/add-career-content
 */
import { getCareersContract } from "@classplay/schemas";
import { request, type RequestInput, type RequestOptions } from "../../http/request";

/** GET /api/public/careers. */
export function getCareers(input: RequestInput = {}, options: RequestOptions = {}) {
  return request(getCareersContract, input, options);
}
