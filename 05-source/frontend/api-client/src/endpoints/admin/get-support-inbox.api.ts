/**
 * @file 05-source/frontend/api-client/src/endpoints/admin/get-support-inbox.api.ts
 * @purpose Gọi GET /api/admin/support qua request() chung (kiểm Zod hai chiều, lỗi → Result)
 * @exports getSupportInbox
 * @reuses http/request, schemas (getSupportInboxContract)
 * @standards CC-05, ADR-0018
 * @change openspec/changes/add-chapy-assistant
 */
import { getSupportInboxContract } from "@classplay/schemas";
import { request, type RequestInput, type RequestOptions } from "../../http/request";

/** GET /api/admin/support. */
export function getSupportInbox(input: RequestInput = {}, options: RequestOptions = {}) {
  return request(getSupportInboxContract, input, options);
}
