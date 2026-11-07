/**
 * @file 05-source/frontend/api-client/src/endpoints/public/get-zh-words.api.ts
 * @purpose Gọi GET /api/public/zh-words qua request() chung (kiểm Zod hai chiều, lỗi → Result)
 * @exports getZhWords
 * @reuses http/request, schemas
 * @standards CC-05, SEC-24
 * @change openspec/changes/zh-learning-plus
 */
import { getZhWordsContract } from "@classplay/schemas";
import { request, type RequestInput, type RequestOptions } from "../../http/request";

/** GET /api/public/zh-words. */
export function getZhWords(input: RequestInput = {}, options: RequestOptions = {}) {
  return request(getZhWordsContract, input, options);
}
