/**
 * @file 05-source/frontend/api-client/src/endpoints/public/get-i18n.api.ts
 * @purpose Gọi hành động `get-i18n` theo hợp đồng dùng chung (một file mỗi hành động)
 * @exports getI18n
 * @reuses http/request, @classplay/schemas (getI18nContract)
 * @standards CC-12, TS-03
 * @change openspec/changes/add-admin-console
 */
import { getI18nContract } from "@classplay/schemas";
import { request, type RequestInput, type RequestOptions } from "../../http/request";

/** Gọi `get-i18n`. */
export function getI18n(input: RequestInput = {}, options: RequestOptions = {}) {
  return request(getI18nContract, input, options);
}
