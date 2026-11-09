/**
 * @file 05-source/frontend/api-client/src/endpoints/learner/get-support-threads.api.ts
 * @purpose Gọi GET /api/learner/support qua request() chung (kiểm Zod hai chiều, lỗi → Result)
 * @exports getSupportThreads
 * @reuses http/request, schemas (getSupportThreadsContract)
 * @standards CC-05, ADR-0018
 * @change openspec/changes/add-chapy-assistant
 */
import { getSupportThreadsContract } from "@classplay/schemas";
import { request, type RequestInput, type RequestOptions } from "../../http/request";

/** GET /api/learner/support. */
export function getSupportThreads(input: RequestInput = {}, options: RequestOptions = {}) {
  return request(getSupportThreadsContract, input, options);
}
