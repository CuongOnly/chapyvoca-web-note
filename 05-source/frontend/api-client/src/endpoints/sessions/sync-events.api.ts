/**
 * @file 05-source/frontend/api-client/src/endpoints/sessions/sync-events.api.ts
 * @purpose Gọi hành động `sync-events` theo hợp đồng dùng chung (một file mỗi hành động)
 * @exports syncEvents
 * @reuses http/request, @classplay/schemas (syncEventsContract)
 * @standards CC-12, TS-03
 * @change openspec/changes/sync-v1
 */
import { syncEventsContract } from "@classplay/schemas";
import { request, type RequestInput, type RequestOptions } from "../../http/request";

/** Gọi `sync-events`. */
export function syncEvents(input: RequestInput = {}, options: RequestOptions = {}) {
  return request(syncEventsContract, input, options);
}
