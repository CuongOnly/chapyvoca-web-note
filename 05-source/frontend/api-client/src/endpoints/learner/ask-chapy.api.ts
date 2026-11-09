/**
 * @file 05-source/frontend/api-client/src/endpoints/learner/ask-chapy.api.ts
 * @purpose Gọi POST /api/learner/support/ask qua request() chung (kiểm Zod hai chiều, lỗi → Result)
 * @exports askChapy
 * @reuses http/request, schemas (askChapyContract)
 * @standards CC-05, ADR-0018
 * @change openspec/changes/add-chapy-assistant
 */
import { askChapyContract } from "@classplay/schemas";
import { request, type RequestInput, type RequestOptions } from "../../http/request";

/** POST /api/learner/support/ask. */
export function askChapy(input: RequestInput, options: RequestOptions = {}) {
  return request(askChapyContract, input, options);
}
