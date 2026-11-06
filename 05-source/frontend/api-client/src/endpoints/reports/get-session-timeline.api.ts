/**
 * @file 05-source/frontend/api-client/src/endpoints/reports/get-session-timeline.api.ts
 * @purpose Gọi hành động `get-session-timeline` theo hợp đồng dùng chung (một file mỗi hành động)
 * @exports getSessionTimeline
 * @reuses http/request, @classplay/schemas (getSessionTimelineContract)
 * @standards CC-12, TS-03
 * @change openspec/changes/sync-v1
 */
import { getSessionTimelineContract } from "@classplay/schemas";
import { request, type RequestInput, type RequestOptions } from "../../http/request";

/** Gọi `get-session-timeline`. */
export function getSessionTimeline(input: RequestInput = {}, options: RequestOptions = {}) {
  return request(getSessionTimelineContract, input, options);
}
