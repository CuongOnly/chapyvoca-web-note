/**
 * @file 05-source/frontend/api-client/src/endpoints/classes/get-classes.api.ts
 * @purpose Gọi hành động `get-classes` theo hợp đồng dùng chung (một file mỗi hành động)
 * @exports getClasses
 * @reuses http/request, @classplay/schemas (getClassesContract)
 * @standards CC-12, TS-03
 * @change openspec/changes/sync-v1
 */
import { getClassesContract } from "@classplay/schemas";
import { request, type RequestInput, type RequestOptions } from "../../http/request";

/** Gọi `get-classes`. */
export function getClasses(input: RequestInput = {}, options: RequestOptions = {}) {
  return request(getClassesContract, input, options);
}
