/**
 * @file 05-source/frontend/api-client/src/endpoints/learner/session-heartbeat.api.ts
 * @purpose Gọi POST /api/learner/presence qua request() chung (kiểm Zod hai chiều, lỗi → Result)
 * @exports sessionHeartbeat
 * @reuses http/request, schemas (sessionHeartbeatContract)
 * @standards CC-05
 * @change openspec/changes/add-admin-activity
 */
import { sessionHeartbeatContract } from "@classplay/schemas";
import { request, type RequestInput, type RequestOptions } from "../../http/request";

/** POST /api/learner/presence. */
export function sessionHeartbeat(input: RequestInput = {}, options: RequestOptions = {}) {
  return request(sessionHeartbeatContract, input, options);
}
