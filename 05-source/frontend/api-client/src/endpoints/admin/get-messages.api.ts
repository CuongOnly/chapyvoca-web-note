/**
 * @file 05-source/frontend/api-client/src/endpoints/admin/get-messages.api.ts
 * @purpose Gọi hành động `get-messages` theo hợp đồng dùng chung (một file mỗi hành động)
 * @exports getMessages
 * @reuses http/request, @classplay/schemas (getMessagesContract)
 * @standards CC-12, TS-03
 * @change openspec/changes/add-admin-console
 */
import { getMessagesContract } from "@classplay/schemas";
import { request, type RequestInput, type RequestOptions } from "../../http/request";

/** Gọi `get-messages`. */
export function getMessages(input: RequestInput = {}, options: RequestOptions = {}) {
  return request(getMessagesContract, input, options);
}
