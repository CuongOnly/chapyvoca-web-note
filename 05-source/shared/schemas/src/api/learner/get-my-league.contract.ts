/**
 * @file 05-source/shared/schemas/src/api/learner/get-my-league.contract.ts
 * @purpose Hợp đồng `get-my-league`: hạng + XP + số phần xong của chính học viên trong kỳ (tuần / mọi lúc), có lọc cấp / bạn là ai
 * @exports getMyLeagueContract
 * @reuses api/contract, zh/league.schema, zh/learner-profile.schema
 * @standards SEC-01, ADR-0006
 * @change openspec/changes/add-learner-league
 */
import { z } from "zod";
import { LEARNER_PERSONAS } from "../../zh/learner-profile.schema";
import { LEAGUE_PERIODS } from "../../zh/league.schema";
import { ZH_LEVELS } from "../../zh/zh-pack.schema";
import { defineContract, none } from "../contract";

/** Truy vấn bảng thi đua (dùng chung với get-league). */
export const leagueQuerySchema = z.object({
  period: z.enum(LEAGUE_PERIODS).default("week"),
  level: z.enum(ZH_LEVELS).optional(),
  persona: z.enum(LEARNER_PERSONAS).optional(),
}).strict();

/** GET /api/learner/league. */
export const getMyLeagueContract = defineContract({
  action: "get-my-league", method: "GET", path: "/api/learner/league", auth: "learner", status: 200,
  params: none, query: leagueQuerySchema, body: none,
  response: z.object({ rank: z.number().int().min(1).nullable(), xp: z.number().int().min(0), sections: z.number().int().min(0), total: z.number().int().min(0) }).strict(),
});
