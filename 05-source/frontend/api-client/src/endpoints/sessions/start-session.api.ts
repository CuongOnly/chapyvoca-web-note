/**
 * @file 05-source/frontend/api-client/src/endpoints/sessions/start-session.api.ts
 * @purpose Gọi hành động `start-session` theo hợp đồng dùng chung (một file mỗi hành động)
 * @exports startSession
 * @reuses http/request, @classplay/schemas (startSessionContract)
 * @standards CC-12, TS-03
 * @change openspec/changes/sync-v1
 */
import { startSessionContract } from "@classplay/schemas";
import { request, type RequestInput, type RequestOptions } from "../../http/request";

/** Gọi `start-session`. */
export function startSession(input: RequestInput = {}, options: RequestOptions = {}) {
  return request(startSessionContract, input, options);
}
