/**
 * @file 05-source/frontend/api-client/src/endpoints/admin/get-help-articles.api.ts
 * @purpose Gọi GET /api/admin/help qua request() chung (kiểm Zod hai chiều, lỗi → Result)
 * @exports getHelpArticles
 * @reuses http/request, schemas (getHelpArticlesContract)
 * @standards CC-05, ADR-0018
 * @change openspec/changes/add-chapy-assistant
 */
import { getHelpArticlesContract } from "@classplay/schemas";
import { request, type RequestInput, type RequestOptions } from "../../http/request";

/** GET /api/admin/help. */
export function getHelpArticles(input: RequestInput = {}, options: RequestOptions = {}) {
  return request(getHelpArticlesContract, input, options);
}
