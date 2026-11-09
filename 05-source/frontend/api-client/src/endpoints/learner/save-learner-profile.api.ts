/**
 * @file 05-source/frontend/api-client/src/endpoints/learner/save-learner-profile.api.ts
 * @purpose Gọi POST /api/learner/profile qua request() chung (kiểm Zod hai chiều, lỗi → Result)
 * @exports saveLearnerProfile
 * @reuses http/request, schemas (saveLearnerProfileContract)
 * @standards CC-05, ADR-0017
 * @change openspec/changes/add-google-sign-in
 */
import { saveLearnerProfileContract } from "@classplay/schemas";
import { request, type RequestInput, type RequestOptions } from "../../http/request";

/** POST /api/learner/profile. */
export function saveLearnerProfile(input: RequestInput, options: RequestOptions = {}) {
  return request(saveLearnerProfileContract, input, options);
}
