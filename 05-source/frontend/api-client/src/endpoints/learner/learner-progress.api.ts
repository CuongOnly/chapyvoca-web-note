/**
 * @file 05-source/frontend/api-client/src/endpoints/learner/learner-progress.api.ts
 * @purpose Gọi POST / GET /api/learner/progress qua request() chung (kiểm Zod hai chiều, lỗi → Result)
 * @exports syncLearnerProgress, getLearnerProgress
 * @reuses http/request, schemas (syncLearnerProgressContract, getLearnerProgressContract)
 * @standards CC-05, ADR-0017
 * @change openspec/changes/add-progress-sync
 */
import { getLearnerProgressContract, syncLearnerProgressContract } from "@classplay/schemas";
import { request, type RequestInput, type RequestOptions } from "../../http/request";

/** POST /api/learner/progress. */
export function syncLearnerProgress(input: RequestInput, options: RequestOptions = {}) {
  return request(syncLearnerProgressContract, input, options);
}

/** GET /api/learner/progress. */
export function getLearnerProgress(input: RequestInput, options: RequestOptions = {}) {
  return request(getLearnerProgressContract, input, options);
}
