/**
 * @file 05-source/shared/schemas/src/api/admin/export-messages.contract.ts
 * @purpose Hợp đồng HTTP của `export-messages`: GET /api/admin/messages/export — tải .xlsx (chỉ thiếu tiếng Anh, hoặc toàn bộ)
 * @exports XLSX_TYPE, exportMessagesContract
 * @reuses api/contract
 * @standards SEC-25, TS-03, ADR-0013 §4
 * @change openspec/changes/add-translation-manager
 */
import { z } from "zod";
import { defineContract, none } from "../contract";

/** Kiểu MIME của .xlsx. */
export const XLSX_TYPE = "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet" as const;

/** GET /api/admin/messages/export (tệp tải về). */
export const exportMessagesContract = defineContract({
  action: "export-messages", method: "GET", path: "/api/admin/messages/export", auth: "admin", status: 200, binary: true,
  params: none,
  query: z.object({ scope: z.enum(["missing", "all"]).default("missing") }).strict(),
  body: none,
  response: z.object({ filename: z.string().regex(/^[a-z0-9-]{1,60}\.xlsx$/), contentType: z.literal(XLSX_TYPE), body: z.instanceof(Uint8Array) }).strict(),
});
