/**
 * @file 05-source/shared/schemas/src/api/admin/admin-support-reply.contract.ts
 * @purpose Hợp đồng `admin-support-reply`: quản trị trả lời trong cuộc
 * @exports adminSupportReplyContract
 * @reuses api/contract, zh/support.schema
 * @standards SEC-01, SEC-07, ADR-0006, ADR-0018
 * @change openspec/changes/add-chapy-assistant
 */
import { z } from "zod";
import { uuidSchema } from "../../zh/support.schema";
import { defineContract, none } from "../contract";

/** POST /api/admin/support/:id/reply. */
export const adminSupportReplyContract = defineContract({
  action: "admin-support-reply", method: "POST", path: "/api/admin/support/:id/reply", auth: "admin", status: 200,
  params: z.object({ id: uuidSchema }).strict(), query: none, body: z.object({ body: z.string().trim().min(1).max(4000) }).strict(),
  response: z.object({ ok: z.literal(true) }).strict(),
});
