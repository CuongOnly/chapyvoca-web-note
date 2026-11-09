/**
 * @file 05-source/shared/schemas/src/api/admin/admin-delete-help-article.contract.ts
 * @purpose Hợp đồng `admin-delete-help-article`: quản trị xoá bài hướng dẫn
 * @exports adminDeleteHelpArticleContract
 * @reuses api/contract, zh/support.schema
 * @standards SEC-01, SEC-07, ADR-0006, ADR-0018
 * @change openspec/changes/add-chapy-assistant
 */
import { z } from "zod";
import { uuidSchema } from "../../zh/support.schema";
import { defineContract, none } from "../contract";

/** POST /api/admin/help/delete. */
export const adminDeleteHelpArticleContract = defineContract({
  action: "admin-delete-help-article", method: "POST", path: "/api/admin/help/delete", auth: "admin", status: 200,
  params: none, query: none, body: z.object({ id: uuidSchema }).strict(),
  response: z.object({ ok: z.literal(true) }).strict(),
});
