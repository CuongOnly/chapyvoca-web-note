/**
 * @file 05-source/frontend/api-client/src/endpoints/learner/record-consent.api.ts
 * @purpose Gọi POST /api/learner/consent qua request() chung
 * @exports recordConsent
 * @reuses http/request, schemas (recordConsentContract)
 * @standards CC-05
 * @change openspec/changes/add-learner-privacy-rights
 */
import { recordConsentContract } from "@classplay/schemas";
import { request, type RequestInput, type RequestOptions } from "../../http/request";

/** POST /api/learner/consent. */
export function recordConsent(input: RequestInput, options: RequestOptions = {}) {
  return request(recordConsentContract, input, options);
}
