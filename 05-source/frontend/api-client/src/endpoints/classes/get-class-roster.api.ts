/**
 * @file 05-source/frontend/api-client/src/endpoints/classes/get-class-roster.api.ts
 * @purpose Gọi hành động `get-class-roster` theo hợp đồng dùng chung (một file mỗi hành động)
 * @exports getClassRoster
 * @reuses http/request, @classplay/schemas (getClassRosterContract)
 * @standards CC-12, TS-03
 * @change openspec/changes/sync-v1
 */
import { getClassRosterContract } from "@classplay/schemas";
import { request, type RequestInput, type RequestOptions } from "../../http/request";

/** Gọi `get-class-roster`. */
export function getClassRoster(input: RequestInput = {}, options: RequestOptions = {}) {
  return request(getClassRosterContract, input, options);
}
