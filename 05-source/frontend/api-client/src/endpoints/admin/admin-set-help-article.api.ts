/**
 * @file 05-source/frontend/api-client/src/endpoints/admin/admin-set-help-article.api.ts
 * @purpose Gọi POST /api/admin/help qua request() chung (kiểm Zod hai chiều, lỗi → Result)
 * @exports adminSetHelpArticle
 * @reuses http/request, schemas (adminSetHelpArticleContract)
 * @standards CC-05, ADR-0018
 * @change openspec/changes/add-chapy-assistant
 */
import { adminSetHelpArticleContract } from "@classplay/schemas";
import { request, type RequestInput, type RequestOptions } from "../../http/request";

/** POST /api/admin/help. */
export function adminSetHelpArticle(input: RequestInput, options: RequestOptions = {}) {
  return request(adminSetHelpArticleContract, input, options);
}
