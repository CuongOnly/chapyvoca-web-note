/**
 * @file 05-source/shared/schemas/src/api/admin/admin-set-word.contract.ts
 * @purpose Hợp đồng POST /api/admin/words — platform_admin thêm hoặc sửa một từ tiếng Trung
 * @exports adminSetWordContract
 * @reuses api/contract, zh/zh-word.schema
 * @standards SEC-04, SEC-24
 * @change openspec/changes/zh-learning-plus
 */
import { z } from "zod";
import { zhWordSchema } from "../../zh/zh-word.schema";
import { defineContract, none } from "../contract";

/** POST /api/admin/words. */
export const adminSetWordContract = defineContract({
  action: "admin-set-word", method: "POST", path: "/api/admin/words", auth: "admin", status: 200,
  params: none, query: none, body: zhWordSchema,
  response: z.object({ ok: z.literal(true) }).strict(),
});
