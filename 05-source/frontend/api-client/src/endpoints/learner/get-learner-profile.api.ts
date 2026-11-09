/**
 * @file 05-source/frontend/api-client/src/endpoints/learner/get-learner-profile.api.ts
 * @purpose Gọi GET /api/learner/profile qua request() chung (kiểm Zod hai chiều, lỗi → Result)
 * @exports getLearnerProfile
 * @reuses http/request, schemas (getLearnerProfileContract)
 * @standards CC-05, ADR-0017
 * @change openspec/changes/add-google-sign-in
 */
import { getLearnerProfileContract } from "@classplay/schemas";
import { request, type RequestInput, type RequestOptions } from "../../http/request";

/** GET /api/learner/profile. */
export function getLearnerProfile(input: RequestInput = {}, options: RequestOptions = {}) {
  return request(getLearnerProfileContract, input, options);
}
