/**
 * @file 05-source/shared/schemas/src/api/admin/admin-delete-word.contract.ts
 * @purpose Hợp đồng POST /api/admin/words/delete — platform_admin xoá một từ đã thêm
 * @exports adminDeleteWordContract
 * @reuses api/contract, zh/zh-word.schema
 * @standards SEC-04, SEC-24
 * @change openspec/changes/zh-learning-plus
 */
import { z } from "zod";
import { zhWordSchema } from "../../zh/zh-word.schema";
import { defineContract, none } from "../contract";

/** POST /api/admin/words/delete. */
export const adminDeleteWordContract = defineContract({
  action: "admin-delete-word", method: "POST", path: "/api/admin/words/delete", auth: "admin", status: 200,
  params: none, query: none, body: zhWordSchema.pick({ zh: true }).strict(),
  response: z.object({ ok: z.literal(true) }).strict(),
});
