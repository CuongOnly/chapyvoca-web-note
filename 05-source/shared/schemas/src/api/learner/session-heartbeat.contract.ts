/**
 * @file 05-source/shared/schemas/src/api/learner/session-heartbeat.contract.ts
 * @purpose Hợp đồng `session-heartbeat`: học viên còn hoạt động (trình duyệt báo mỗi ~2 phút khi tab mở) — cập nhật lần hoạt động cuối của phiên của chính mình
 * @exports sessionHeartbeatContract
 * @reuses api/contract
 * @standards SEC-01 (không IP, email che), SEC-04, ADR-0006
 * @change openspec/changes/add-admin-activity
 */
import { z } from "zod";
import { defineContract, none } from "../contract";

/** POST /api/learner/presence. */
export const sessionHeartbeatContract = defineContract({
  action: "session-heartbeat", method: "POST", path: "/api/learner/presence", auth: "learner", status: 200,
  params: none, query: none, body: none,
  response: z.object({ ok: z.literal(true) }).strict(),
});
