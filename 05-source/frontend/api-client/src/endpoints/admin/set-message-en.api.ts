/**
 * @file 05-source/frontend/api-client/src/endpoints/admin/set-message-en.api.ts
 * @purpose Gọi hành động `set-message-en` theo hợp đồng dùng chung (một file mỗi hành động)
 * @exports setMessageEn
 * @reuses http/request, @classplay/schemas (setMessageEnContract)
 * @standards CC-12, TS-03
 * @change openspec/changes/add-admin-console
 */
import { setMessageEnContract } from "@classplay/schemas";
import { request, type RequestInput, type RequestOptions } from "../../http/request";

/** Gọi `set-message-en`. */
export function setMessageEn(input: RequestInput = {}, options: RequestOptions = {}) {
  return request(setMessageEnContract, input, options);
}
