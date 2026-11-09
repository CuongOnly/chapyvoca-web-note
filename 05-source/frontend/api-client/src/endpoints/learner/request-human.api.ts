/**
 * @file 05-source/frontend/api-client/src/endpoints/learner/request-human.api.ts
 * @purpose Gọi POST /api/learner/support/:id/human qua request() chung (kiểm Zod hai chiều, lỗi → Result)
 * @exports requestHuman
 * @reuses http/request, schemas (requestHumanContract)
 * @standards CC-05, ADR-0018
 * @change openspec/changes/add-chapy-assistant
 */
import { requestHumanContract } from "@classplay/schemas";
import { request, type RequestInput, type RequestOptions } from "../../http/request";

/** POST /api/learner/support/:id/human. */
export function requestHuman(input: RequestInput, options: RequestOptions = {}) {
  return request(requestHumanContract, input, options);
}
