/**
 * @file 05-source/shared/schemas/src/api/public/get-zh-words.contract.ts
 * @purpose Hợp đồng GET /api/public/zh-words — từ do admin thêm (công khai, web gộp vào từ điển tra từ và lưu bản sao offline)
 * @exports getZhWordsContract
 * @reuses api/contract, zh/zh-word.schema
 * @standards SEC-24, ADR-0015
 * @change openspec/changes/zh-learning-plus
 */
import { z } from "zod";
import { zhWordSchema, ZH_WORD_MAX } from "../../zh/zh-word.schema";
import { defineContract, none } from "../contract";

/** GET /api/public/zh-words. */
export const getZhWordsContract = defineContract({
  action: "get-zh-words", method: "GET", path: "/api/public/zh-words", auth: "public", status: 200, revalidate: true,
  params: none, query: none, body: none,
  response: z.object({ words: z.array(zhWordSchema).max(ZH_WORD_MAX) }).strict(),
});
