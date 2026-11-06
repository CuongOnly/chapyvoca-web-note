/**
 * @file 05-source/frontend/api-client/src/endpoints/classes/create-class.api.ts
 * @purpose Gọi hành động `create-class` theo hợp đồng dùng chung (một file mỗi hành động)
 * @exports createClass
 * @reuses http/request, @classplay/schemas (createClassContract)
 * @standards CC-12, TS-03
 * @change openspec/changes/sync-v1
 */
import { createClassContract } from "@classplay/schemas";
import { request, type RequestInput, type RequestOptions } from "../../http/request";

/** Gọi `create-class`. */
export function createClass(input: RequestInput = {}, options: RequestOptions = {}) {
  return request(createClassContract, input, options);
}
