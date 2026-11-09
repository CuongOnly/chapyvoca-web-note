/**
 * @file 05-source/shared/schemas/src/api/public/get-league.contract.ts
 * @purpose Hợp đồng `get-league` (công khai): 20 học viên dẫn đầu theo XP tuần / mọi lúc, lọc cấp / bạn là ai; tên ẩn → null; không id, không email
 * @exports getLeagueContract
 * @reuses api/contract, zh/league.schema, api/learner/get-my-league (leagueQuerySchema)
 * @standards SEC-01, rule 6 (chỉ dòng có XP, không danh sách cuối bảng), ADR-0006
 * @change openspec/changes/add-learner-league
 */
import { z } from "zod";
import { LEAGUE_TOP, leagueRowSchema } from "../../zh/league.schema";
import { defineContract, none } from "../contract";
import { leagueQuerySchema } from "../learner/get-my-league.contract";

/** GET /api/public/league. */
export const getLeagueContract = defineContract({
  action: "get-league", method: "GET", path: "/api/public/league", auth: "public", status: 200, rate: "board",
  params: none, query: leagueQuerySchema, body: none,
  response: z.object({ rows: z.array(leagueRowSchema).max(LEAGUE_TOP), total: z.number().int().min(0) }).strict(),
});
