/**
 * @file 05-source/shared/schemas/src/api/learner/sync-learner-xp.contract.ts
 * @purpose Hợp đồng `sync-learner-xp`: học viên gửi lô hoạt động có XP (≤ 200) lên tài khoản; trả số XP thực nhận (gửi lại không cộng hai lần, trần mỗi ngày ở CSDL)
 * @exports syncLearnerXpContract
 * @reuses api/contract, zh/league.schema
 * @standards SEC-07, ADR-0006, rule 6
 * @change openspec/changes/add-learner-league
 */
import { z } from "zod";
import { xpEventSchema } from "../../zh/league.schema";
import { defineContract, none } from "../contract";

const MAX_BATCH = 200;

/** POST /api/learner/xp. */
export const syncLearnerXpContract = defineContract({
  action: "sync-learner-xp", method: "POST", path: "/api/learner/xp", auth: "learner", status: 200,
  params: none, query: none, body: z.object({ events: z.array(xpEventSchema).max(MAX_BATCH) }).strict(),
  response: z.object({ added: z.number().int().min(0) }).strict(),
});
