/**
 * @file 05-source/shared/schemas/src/api/admin/admin-support-status.contract.ts
 * @purpose Hợp đồng `admin-support-status`: quản trị đổi trạng thái cuộc
 * @exports adminSupportStatusContract
 * @reuses api/contract, zh/support.schema
 * @standards SEC-01, SEC-07, ADR-0006, ADR-0018
 * @change openspec/changes/add-chapy-assistant
 */
import { z } from "zod";
import { SUPPORT_STATUSES, uuidSchema } from "../../zh/support.schema";
import { defineContract, none } from "../contract";

/** POST /api/admin/support/:id/status. */
export const adminSupportStatusContract = defineContract({
  action: "admin-support-status", method: "POST", path: "/api/admin/support/:id/status", auth: "admin", status: 200,
  params: z.object({ id: uuidSchema }).strict(), query: none, body: z.object({ status: z.enum(SUPPORT_STATUSES) }).strict(),
  response: z.object({ ok: z.literal(true) }).strict(),
});
