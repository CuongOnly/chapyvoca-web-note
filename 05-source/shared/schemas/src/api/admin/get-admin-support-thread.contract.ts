/**
 * @file 05-source/shared/schemas/src/api/admin/get-admin-support-thread.contract.ts
 * @purpose Hợp đồng `get-admin-support-thread`: quản trị mở một cuộc (đánh dấu đã đọc)
 * @exports getAdminSupportThreadContract
 * @reuses api/contract, zh/support.schema
 * @standards SEC-01, SEC-07, ADR-0006, ADR-0018
 * @change openspec/changes/add-chapy-assistant
 */
import { z } from "zod";
import { supportMessageSchema, supportThreadSchema, uuidSchema } from "../../zh/support.schema";
import { defineContract, none } from "../contract";

/** GET /api/admin/support/:id. */
export const getAdminSupportThreadContract = defineContract({
  action: "get-admin-support-thread", method: "GET", path: "/api/admin/support/:id", auth: "admin", status: 200,
  params: z.object({ id: uuidSchema }).strict(), query: none, body: none,
  response: z.object({ thread: supportThreadSchema, messages: z.array(supportMessageSchema).max(500) }).strict(),
});
