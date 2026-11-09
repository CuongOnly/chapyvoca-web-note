/**
 * @file 05-source/shared/schemas/src/api/learner/get-support-thread.contract.ts
 * @purpose Hợp đồng `get-support-thread`: một cuộc của học viên + tin nhắn (đánh dấu đã đọc)
 * @exports getSupportThreadContract
 * @reuses api/contract, zh/support.schema
 * @standards SEC-01, SEC-07, ADR-0006, ADR-0018
 * @change openspec/changes/add-chapy-assistant
 */
import { z } from "zod";
import { supportMessageSchema, supportThreadSchema, uuidSchema } from "../../zh/support.schema";
import { defineContract, none } from "../contract";

/** GET /api/learner/support/:id. */
export const getSupportThreadContract = defineContract({
  action: "get-support-thread", method: "GET", path: "/api/learner/support/:id", auth: "learner", status: 200,
  params: z.object({ id: uuidSchema }).strict(), query: none, body: none,
  response: z.object({ thread: supportThreadSchema, messages: z.array(supportMessageSchema).max(500) }).strict(),
});
