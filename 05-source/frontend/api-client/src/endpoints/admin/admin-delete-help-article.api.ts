/**
 * @file 05-source/frontend/api-client/src/endpoints/admin/admin-delete-help-article.api.ts
 * @purpose Gọi POST /api/admin/help/delete qua request() chung (kiểm Zod hai chiều, lỗi → Result)
 * @exports adminDeleteHelpArticle
 * @reuses http/request, schemas (adminDeleteHelpArticleContract)
 * @standards CC-05, ADR-0018
 * @change openspec/changes/add-chapy-assistant
 */
import { adminDeleteHelpArticleContract } from "@classplay/schemas";
import { request, type RequestInput, type RequestOptions } from "../../http/request";

/** POST /api/admin/help/delete. */
export function adminDeleteHelpArticle(input: RequestInput, options: RequestOptions = {}) {
  return request(adminDeleteHelpArticleContract, input, options);
}
