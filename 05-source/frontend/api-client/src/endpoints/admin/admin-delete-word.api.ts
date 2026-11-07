/**
 * @file 05-source/frontend/api-client/src/endpoints/admin/admin-delete-word.api.ts
 * @purpose Gọi POST /api/admin/words/delete qua request() chung (kiểm Zod hai chiều, lỗi → Result)
 * @exports adminDeleteWord
 * @reuses http/request, schemas
 * @standards CC-05, SEC-24
 * @change openspec/changes/zh-learning-plus
 */
import { adminDeleteWordContract } from "@classplay/schemas";
import { request, type RequestInput, type RequestOptions } from "../../http/request";

/** POST /api/admin/words/delete. */
export function adminDeleteWord(input: RequestInput = {}, options: RequestOptions = {}) {
  return request(adminDeleteWordContract, input, options);
}
