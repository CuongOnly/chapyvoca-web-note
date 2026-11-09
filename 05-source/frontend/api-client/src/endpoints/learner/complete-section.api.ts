/**
 * @file 05-source/frontend/api-client/src/endpoints/learner/complete-section.api.ts
 * @purpose Gọi POST /api/learner/sections qua request() chung (kiểm Zod hai chiều, lỗi → Result)
 * @exports completeSection
 * @reuses http/request, schemas (completeSectionContract)
 * @standards CC-05, ADR-0017
 * @change openspec/changes/add-learner-league
 */
import { completeSectionContract } from "@classplay/schemas";
import { request, type RequestInput, type RequestOptions } from "../../http/request";

/** POST /api/learner/sections. */
export function completeSection(input: RequestInput, options: RequestOptions = {}) {
  return request(completeSectionContract, input, options);
}
