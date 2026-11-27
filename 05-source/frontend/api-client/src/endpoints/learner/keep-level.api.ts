/**
 * @file 05-source/frontend/api-client/src/endpoints/learner/keep-level.api.ts
 * @purpose Gọi POST /api/learner/kept-levels qua request() chung (kiểm Zod hai chiều, lỗi → Result)
 * @exports keepLevel
 * @reuses http/request, schemas (keepLevelContract)
 * @standards CC-05, ADR-0019
 * @change openspec/changes/add-kept-levels
 */
import { keepLevelContract } from "@classplay/schemas";
import { request, type RequestInput, type RequestOptions } from "../../http/request";

/** POST /api/learner/kept-levels. */
export function keepLevel(input: RequestInput, options: RequestOptions = {}) {
  return request(keepLevelContract, input, options);
}
