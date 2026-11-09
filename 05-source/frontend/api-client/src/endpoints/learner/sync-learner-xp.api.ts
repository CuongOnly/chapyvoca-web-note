/**
 * @file 05-source/frontend/api-client/src/endpoints/learner/sync-learner-xp.api.ts
 * @purpose Gọi POST /api/learner/xp qua request() chung (kiểm Zod hai chiều, lỗi → Result)
 * @exports syncLearnerXp
 * @reuses http/request, schemas (syncLearnerXpContract)
 * @standards CC-05, ADR-0017
 * @change openspec/changes/add-learner-league
 */
import { syncLearnerXpContract } from "@classplay/schemas";
import { request, type RequestInput, type RequestOptions } from "../../http/request";

/** POST /api/learner/xp. */
export function syncLearnerXp(input: RequestInput, options: RequestOptions = {}) {
  return request(syncLearnerXpContract, input, options);
}
