/**
 * @file 05-source/frontend/api-client/src/endpoints/sessions/undo-event.api.ts
 * @purpose Gọi hành động `undo-event` theo hợp đồng dùng chung (một file mỗi hành động)
 * @exports undoEvent
 * @reuses http/request, @classplay/schemas (undoEventContract)
 * @standards CC-12, TS-03
 * @change openspec/changes/sync-v1
 */
import { undoEventContract } from "@classplay/schemas";
import { request, type RequestInput, type RequestOptions } from "../../http/request";

/** Gọi `undo-event`. */
export function undoEvent(input: RequestInput = {}, options: RequestOptions = {}) {
  return request(undoEventContract, input, options);
}
