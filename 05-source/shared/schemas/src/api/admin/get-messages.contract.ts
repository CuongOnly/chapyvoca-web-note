/**
 * @file 05-source/shared/schemas/src/api/admin/get-messages.contract.ts
 * @purpose Hợp đồng HTTP của `get-messages`: GET /api/admin/messages — danh mục bản dịch (lọc thiếu tiếng Anh / lỗi thời, tìm kiếm) + tiến độ
 * @exports getMessagesContract
 * @reuses api/contract
 * @standards SEC-01, TS-03, ADR-0013
 * @change openspec/changes/add-translation-manager
 */
import { z } from "zod";
import { defineContract, none } from "../contract";

/** GET /api/admin/messages. */
export const getMessagesContract = defineContract({
  action: "get-messages", method: "GET", path: "/api/admin/messages", auth: "admin", status: 200,
  params: none,
  query: z.object({ filter: z.enum(["all", "missing", "obsolete"]).default("all"), q: z.string().max(100).default("") }).strict(),
  body: none,
  response: z.object({ messages: z.array(z.object({ key: z.string(), source: z.enum(["code", "content"]), vi: z.string(), en: z.string(), status: z.enum(["active", "obsolete"]) }).strict()), total: z.number().int(), missing: z.number().int() }).strict(),
});
