/**
 * @file 05-source/shared/schemas/src/api/sessions/undo-event.contract.ts
 * @purpose Hợp đồng HTTP của `undo-event`: POST /api/sessions/:sessionId/undo — hoàn tác bằng cách thêm override.applied (không sửa dòng cũ); phản hồi .strict()
 * @exports undoEventContract
 * @reuses api/contract
 * @standards SEC-01 (.strict() response), TS-03, CC-12
 * @change openspec/changes/server-core
 */
import { z } from "zod";
import { defineContract, none } from "../contract";

/** POST /api/sessions/:sessionId/undo → api.undo_event. */
export const undoEventContract = defineContract({
  action: "undo-event", method: "POST", path: "/api/sessions/:sessionId/undo", auth: "teacher", status: 200,
  params: z.object({ sessionId: z.uuid() }).strict(),
  query: none,
  body: z.object({ deviceId: z.string().regex(/^[A-Za-z0-9_-]{1,64}$/), seq: z.number().int().min(0), reason: z.string().max(200) }).strict(),
  response: z.object({ eventId: z.string().regex(/^[0-9]{1,19}$/) }).strict(),
});
