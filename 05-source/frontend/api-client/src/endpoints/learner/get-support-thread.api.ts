/**
 * @file 05-source/frontend/api-client/src/endpoints/learner/get-support-thread.api.ts
 * @purpose Gọi GET /api/learner/support/:id qua request() chung (kiểm Zod hai chiều, lỗi → Result)
 * @exports getSupportThread
 * @reuses http/request, schemas (getSupportThreadContract)
 * @standards CC-05, ADR-0018
 * @change openspec/changes/add-chapy-assistant
 */
import { getSupportThreadContract } from "@classplay/schemas";
import { request, type RequestInput, type RequestOptions } from "../../http/request";

/** GET /api/learner/support/:id. */
export function getSupportThread(input: RequestInput, options: RequestOptions = {}) {
  return request(getSupportThreadContract, input, options);
}
