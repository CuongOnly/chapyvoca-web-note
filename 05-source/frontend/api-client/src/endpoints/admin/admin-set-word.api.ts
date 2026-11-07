/**
 * @file 05-source/frontend/api-client/src/endpoints/admin/admin-set-word.api.ts
 * @purpose Gọi POST /api/admin/words qua request() chung (kiểm Zod hai chiều, lỗi → Result)
 * @exports adminSetWord
 * @reuses http/request, schemas
 * @standards CC-05, SEC-24
 * @change openspec/changes/zh-learning-plus
 */
import { adminSetWordContract } from "@classplay/schemas";
import { request, type RequestInput, type RequestOptions } from "../../http/request";

/** POST /api/admin/words. */
export function adminSetWord(input: RequestInput = {}, options: RequestOptions = {}) {
  return request(adminSetWordContract, input, options);
}
