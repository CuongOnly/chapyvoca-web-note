/**
 * @file 05-source/frontend/api-client/src/endpoints/learner/rate-support-message.api.ts
 * @purpose Gọi POST /api/learner/support/messages/:id/rate qua request() chung (kiểm Zod hai chiều, lỗi → Result)
 * @exports rateSupportMessage
 * @reuses http/request, schemas (rateSupportMessageContract)
 * @standards CC-05, ADR-0018
 * @change openspec/changes/add-support-rating
 */
import { rateSupportMessageContract } from "@classplay/schemas";
import { request, type RequestInput, type RequestOptions } from "../../http/request";

/** POST /api/learner/support/messages/:id/rate. */
export function rateSupportMessage(input: RequestInput, options: RequestOptions = {}) {
  return request(rateSupportMessageContract, input, options);
}
