/**
 * @file 05-source/shared/schemas/src/api/sessions/start-session.contract.ts
 * @purpose Hợp đồng HTTP của `start-session`: POST /api/sessions — mở một tiết học cho lớp của giáo viên; phản hồi .strict()
 * @exports startSessionContract
 * @reuses api/contract
 * @standards SEC-01 (.strict() response), TS-03, CC-12
 * @change openspec/changes/server-core
 */
import { z } from "zod";
import { defineContract, none } from "../contract";

/** POST /api/sessions → api.start_session. */
export const startSessionContract = defineContract({
  action: "start-session", method: "POST", path: "/api/sessions", auth: "teacher", status: 201,
  params: none,
  query: none,
  body: z.object({ classId: z.uuid(), subject: z.enum(["chinese", "math", "literature", "english", "history", "physics", "chemistry"]), clientKey: z.string().regex(/^[A-Za-z0-9_-]{1,64}$/).optional() }).strict(),
  response: z.object({ sessionId: z.uuid() }).strict(),
});
