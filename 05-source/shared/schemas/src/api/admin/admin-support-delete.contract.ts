/**
 * @file 05-source/shared/schemas/src/api/admin/admin-support-delete.contract.ts
 * @purpose Hợp đồng `admin-support-delete`: quản trị xoá một cuộc
 * @exports adminSupportDeleteContract
 * @reuses api/contract, zh/support.schema
 * @standards SEC-01, SEC-07, ADR-0006, ADR-0018
 * @change openspec/changes/add-chapy-assistant
 */
import { z } from "zod";
import { uuidSchema } from "../../zh/support.schema";
import { defineContract, none } from "../contract";

/** POST /api/admin/support/:id/delete. */
export const adminSupportDeleteContract = defineContract({
  action: "admin-support-delete", method: "POST", path: "/api/admin/support/:id/delete", auth: "admin", status: 200,
  params: z.object({ id: uuidSchema }).strict(), query: none, body: none,
  response: z.object({ ok: z.literal(true) }).strict(),
});
