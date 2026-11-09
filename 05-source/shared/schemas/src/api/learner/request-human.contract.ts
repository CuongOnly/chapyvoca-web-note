/**
 * @file 05-source/shared/schemas/src/api/learner/request-human.contract.ts
 * @purpose Hợp đồng `request-human`: học viên nhờ người hỗ trợ trong cuộc của mình
 * @exports requestHumanContract
 * @reuses api/contract, zh/support.schema
 * @standards SEC-01, SEC-07, ADR-0006, ADR-0018
 * @change openspec/changes/add-chapy-assistant
 */
import { z } from "zod";
import { uuidSchema } from "../../zh/support.schema";
import { defineContract, none } from "../contract";

/** POST /api/learner/support/:id/human. */
export const requestHumanContract = defineContract({
  action: "request-human", method: "POST", path: "/api/learner/support/:id/human", auth: "learner", status: 200,
  params: z.object({ id: uuidSchema }).strict(), query: none, body: none,
  response: z.object({ ok: z.literal(true) }).strict(),
});
