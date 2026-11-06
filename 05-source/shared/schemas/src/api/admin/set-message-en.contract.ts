/**
 * @file 05-source/shared/schemas/src/api/admin/set-message-en.contract.ts
 * @purpose Hợp đồng HTTP của `set-message-en`: POST /api/admin/messages/:key — đặt tiếng Anh của một khoá (tham số {x} phải khớp tiếng Việt)
 * @exports setMessageEnContract
 * @reuses api/contract
 * @standards SEC-01, SEC-25, TS-03
 * @change openspec/changes/add-translation-manager
 */
import { z } from "zod";
import { defineContract, none } from "../contract";

/** POST /api/admin/messages/:key. */
export const setMessageEnContract = defineContract({
  action: "set-message-en", method: "POST", path: "/api/admin/messages/:key", auth: "admin", status: 200,
  params: z.object({ key: z.string().regex(/^[a-zA-Z][a-zA-Z0-9_.-]{2,200}$/) }).strict(),
  query: none,
  body: z.object({ en: z.string().max(2000) }).strict(),
  response: z.object({ ok: z.literal(true) }).strict(),
});
