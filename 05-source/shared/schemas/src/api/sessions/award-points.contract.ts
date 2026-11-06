/**
 * @file 05-source/shared/schemas/src/api/sessions/award-points.contract.ts
 * @purpose Hợp đồng HTTP của `award-points`: POST /api/sessions/:sessionId/awards — cộng điểm từ server (chỉ dương); phản hồi .strict()
 * @exports awardPointsContract
 * @reuses api/contract
 * @standards SEC-01 (.strict() response), TS-03, CC-12
 * @change openspec/changes/server-core
 */
import { z } from "zod";
import { defineContract, none } from "../contract";

/** POST /api/sessions/:sessionId/awards → api.award_points. */
export const awardPointsContract = defineContract({
  action: "award-points", method: "POST", path: "/api/sessions/:sessionId/awards", auth: "teacher", status: 201,
  params: z.object({ sessionId: z.uuid() }).strict(),
  query: none,
  body: z.object({ teamId: z.uuid().nullable(), studentId: z.uuid().nullable(), questionId: z.string().min(1).max(80),
    points: z.number().int().min(0).max(9999), role: z.enum(["primary", "assist", "rebound"]) }).strict(),
  response: z.object({ eventId: z.string().regex(/^[0-9]{1,19}$/) }).strict(),
});
