/**
 * @file 05-source/shared/schemas/src/api/learner/get-support-threads.contract.ts
 * @purpose Hợp đồng `get-support-threads`: các cuộc hỏi đáp của học viên (mới nhất trước) + số cuộc có trả lời chưa đọc
 * @exports getSupportThreadsContract
 * @reuses api/contract, zh/support.schema
 * @standards SEC-01, SEC-07, ADR-0006, ADR-0018
 * @change openspec/changes/add-chapy-assistant
 */
import { z } from "zod";
import { supportThreadSchema } from "../../zh/support.schema";
import { defineContract, none } from "../contract";

/** GET /api/learner/support. */
export const getSupportThreadsContract = defineContract({
  action: "get-support-threads", method: "GET", path: "/api/learner/support", auth: "learner", status: 200,
  params: none, query: none, body: none,
  response: z.object({ threads: z.array(supportThreadSchema).max(100), unread: z.number().int().min(0) }).strict(),
});
