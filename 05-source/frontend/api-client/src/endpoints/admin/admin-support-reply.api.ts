/**
 * @file 05-source/frontend/api-client/src/endpoints/admin/admin-support-reply.api.ts
 * @purpose Gọi POST /api/admin/support/:id/reply qua request() chung (kiểm Zod hai chiều, lỗi → Result)
 * @exports adminSupportReply
 * @reuses http/request, schemas (adminSupportReplyContract)
 * @standards CC-05, ADR-0018
 * @change openspec/changes/add-chapy-assistant
 */
import { adminSupportReplyContract } from "@classplay/schemas";
import { request, type RequestInput, type RequestOptions } from "../../http/request";

/** POST /api/admin/support/:id/reply. */
export function adminSupportReply(input: RequestInput, options: RequestOptions = {}) {
  return request(adminSupportReplyContract, input, options);
}
