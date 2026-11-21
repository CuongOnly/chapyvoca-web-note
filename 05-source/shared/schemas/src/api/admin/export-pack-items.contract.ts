/**
 * @file 05-source/shared/schemas/src/api/admin/export-pack-items.contract.ts
 * @purpose Hợp đồng `export-pack-items`: POST /api/admin/zh-packs/export — xuất toàn bộ dữ liệu hiện hành (đã gộp gói tĩnh + bản sửa) của 1 gói HSK/Ngữ pháp ra tệp .xlsx
 * @exports exportPackItemsContract
 * @reuses api/contract, zh/zh-pack-edit.schema, export-messages (XLSX_TYPE)
 * @standards SEC-01, SEC-25, ADR-0006
 * @change openspec/changes/add-admin-hsk-cms
 */
import { z } from "zod";
import { zhPackKeySchema } from "../../zh/zh-pack-edit.schema";
import { defineContract, none } from "../contract";
import { XLSX_TYPE } from "./export-messages.contract";

/** POST /api/admin/zh-packs/export. */
export const exportPackItemsContract = defineContract({
  action: "export-pack-items", method: "POST", path: "/api/admin/zh-packs/export", auth: "admin", status: 200, binary: true, rate: "reset",
  params: none,
  query: none,
  body: z.object({ packKey: zhPackKeySchema }).strict(),
  response: z.object({ filename: z.string().regex(/^[a-z0-9_-]{1,80}\.xlsx$/), contentType: z.literal(XLSX_TYPE), body: z.instanceof(Uint8Array) }).strict(),
});
