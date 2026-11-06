/**
 * @file 05-source/shared/schemas/src/api/reports/get-team-totals.contract.ts
 * @purpose Hợp đồng HTTP của `get-team-totals`: GET /api/reports/team-totals — tổng điểm mỗi tổ của một tiết; phản hồi .strict()
 * @exports getTeamTotalsContract
 * @reuses api/contract
 * @standards SEC-01 (.strict() response), TS-03, CC-12
 * @change openspec/changes/server-core
 */
import { z } from "zod";
import { defineContract, none } from "../contract";

/** GET /api/reports/team-totals → report.team_totals. */
export const getTeamTotalsContract = defineContract({
  action: "get-team-totals", method: "GET", path: "/api/reports/team-totals", auth: "teacher", status: 200,
  params: none,
  query: z.object({ sessionId: z.uuid() }).strict(),
  body: none,
  response: z.object({ totals: z.array(z.object({ teamId: z.uuid(), teamName: z.string(), points: z.number().int().min(0) }).strict()) }).strict(),
});
