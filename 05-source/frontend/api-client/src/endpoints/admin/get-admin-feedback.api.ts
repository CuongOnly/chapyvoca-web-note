/**
 * @file 05-source/frontend/api-client/src/endpoints/admin/get-admin-feedback.api.ts
 * @purpose Gọi `get-admin-feedback` (GET /api/admin/feedback)
 * @exports getAdminFeedback
 * @reuses http/request
 * @standards ADR-0006
 * @change openspec/changes/add-launch-access
 */
import { getAdminFeedbackContract } from "@classplay/schemas";
import { request, type RequestInput, type RequestOptions } from "../../http/request";

/** GET /api/admin/feedback. */
export function getAdminFeedback(input: RequestInput = {}, options: RequestOptions = {}) {
  return request(getAdminFeedbackContract, input, options);
}
