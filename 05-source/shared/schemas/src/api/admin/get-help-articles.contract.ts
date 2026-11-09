/**
 * @file 05-source/shared/schemas/src/api/admin/get-help-articles.contract.ts
 * @purpose Hợp đồng `get-help-articles`: mọi bài hướng dẫn (cả bản nháp) cho quản trị
 * @exports getHelpArticlesContract
 * @reuses api/contract, zh/support.schema
 * @standards SEC-01, SEC-07, ADR-0006, ADR-0018
 * @change openspec/changes/add-chapy-assistant
 */
import { z } from "zod";
import { helpArticleSchema } from "../../zh/support.schema";
import { defineContract, none } from "../contract";

/** GET /api/admin/help. */
export const getHelpArticlesContract = defineContract({
  action: "get-help-articles", method: "GET", path: "/api/admin/help", auth: "admin", status: 200,
  params: none, query: none, body: none,
  response: z.object({ articles: z.array(helpArticleSchema).max(500) }).strict(),
});
