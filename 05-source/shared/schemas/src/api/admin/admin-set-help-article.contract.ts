/**
 * @file 05-source/shared/schemas/src/api/admin/admin-set-help-article.contract.ts
 * @purpose Hợp đồng `admin-set-help-article`: quản trị thêm/sửa bài hướng dẫn
 * @exports adminSetHelpArticleContract
 * @reuses api/contract, zh/support.schema
 * @standards SEC-01, SEC-07, ADR-0006, ADR-0018
 * @change openspec/changes/add-chapy-assistant
 */
import { z } from "zod";
import { helpArticleSchema, uuidSchema } from "../../zh/support.schema";
import { defineContract, none } from "../contract";

/** POST /api/admin/help. */
export const adminSetHelpArticleContract = defineContract({
  action: "admin-set-help-article", method: "POST", path: "/api/admin/help", auth: "admin", status: 200,
  params: none, query: none, body: helpArticleSchema,
  response: z.object({ id: uuidSchema }).strict(),
});
