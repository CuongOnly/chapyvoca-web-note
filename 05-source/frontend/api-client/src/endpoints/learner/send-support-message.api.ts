/**
 * @file 05-source/frontend/api-client/src/endpoints/learner/send-support-message.api.ts
 * @purpose Gọi `send-support-message` (POST /api/learner/support/messages) — nhắn thẳng cho đội ChapyVoca
 * @exports sendSupportMessage
 * @reuses http/request
 * @standards ADR-0006
 * @change openspec/changes/add-launch-access
 */
import { sendSupportMessageContract } from "@classplay/schemas";
import { request, type RequestInput, type RequestOptions } from "../../http/request";

/** POST /api/learner/support/messages. */
export function sendSupportMessage(input: RequestInput = {}, options: RequestOptions = {}) {
  return request(sendSupportMessageContract, input, options);
}
