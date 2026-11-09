/**
 * @file 05-source/shared/schemas/src/api/learner/complete-section.contract.ts
 * @purpose Hợp đồng `complete-section`: học viên hoàn thành một phần (cấp HSK × nhóm chủ đề) → ghi một lần + thưởng 20 XP lần đầu
 * @exports completeSectionContract
 * @reuses api/contract, zh/league.schema, zh/zh-pack.schema
 * @standards SEC-07, ADR-0006, rule 6
 * @change openspec/changes/add-learner-league
 */
import { z } from "zod";
import { TOPIC_GROUP_IDS } from "../../zh/league.schema";
import { ZH_LEVELS } from "../../zh/zh-pack.schema";
import { defineContract, none } from "../contract";

/** POST /api/learner/sections. */
export const completeSectionContract = defineContract({
  action: "complete-section", method: "POST", path: "/api/learner/sections", auth: "learner", status: 200,
  params: none, query: none, body: z.object({ level: z.enum(ZH_LEVELS), topic: z.enum(TOPIC_GROUP_IDS) }).strict(),
  response: z.object({ first: z.boolean() }).strict(),
});
