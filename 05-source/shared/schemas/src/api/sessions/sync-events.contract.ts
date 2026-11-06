/**
 * @file 05-source/shared/schemas/src/api/sessions/sync-events.contract.ts
 * @purpose Hợp đồng HTTP của `sync-events`: POST /api/sessions/:sessionId/events — đồng bộ lô sự kiện của một thiết bị (≤ 500, gửi lại không nhân đôi); phản hồi .strict()
 * @exports SYNC_EVENT_TYPES, syncEventsContract
 * @reuses api/contract
 * @standards SEC-01 (.strict() response), TS-03, CC-12
 * @change openspec/changes/server-core
 */
import { z } from "zod";
import { defineContract, eventPayloadSchema, none } from "../contract";

/** Loại sự kiện máy chủ nhận (khớp CHECK của app.events). */
export const SYNC_EVENT_TYPES = ["attendance.set", "draw.made", "question.shown", "answer.judged", "points.awarded", "pass.granted",
  "pass.used", "lifeline.used", "override.applied", "game.started", "game.finished"] as const;
/** POST /api/sessions/:sessionId/events → api.sync_events. */
export const syncEventsContract = defineContract({
  action: "sync-events", method: "POST", path: "/api/sessions/:sessionId/events", auth: "teacher", status: 200, rate: "sync",
  params: z.object({ sessionId: z.uuid() }).strict(),
  query: none,
  body: z.object({ deviceId: z.string().regex(/^[A-Za-z0-9_-]{1,64}$/), events: z.array(z.object({
    seq: z.number().int().min(0), type: z.enum(SYNC_EVENT_TYPES), payload: eventPayloadSchema.optional(), at: z.iso.datetime(),
  }).strict()).max(500) }).strict(),
  response: z.object({ stored: z.number().int().min(0) }).strict(),
});
