/**
 * @file 05-source/shared/schemas/src/api/reports/get-session-timeline.contract.ts
 * @purpose Hợp đồng HTTP của `get-session-timeline`: GET /api/reports/sessions/:sessionId/timeline — dòng thời gian sự kiện của tiết (tối đa 1000); phản hồi .strict()
 * @exports getSessionTimelineContract
 * @reuses api/contract
 * @standards SEC-01 (.strict() response), TS-03, CC-12
 * @change openspec/changes/server-core
 */
import { z } from "zod";
import { defineContract, eventPayloadSchema, none } from "../contract";

/** GET /api/reports/sessions/:sessionId/timeline → report.session_timeline. */
export const getSessionTimelineContract = defineContract({
  action: "get-session-timeline", method: "GET", path: "/api/reports/sessions/:sessionId/timeline", auth: "teacher", status: 200,
  params: z.object({ sessionId: z.uuid() }).strict(),
  query: none,
  body: none,
  response: z.object({ events: z.array(z.object({ occurredAt: z.string(), deviceId: z.string(), seq: z.number().int(), type: z.string(), payload: eventPayloadSchema }).strict()) }).strict(),
});
