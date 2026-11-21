/**
 * @file 05-source/shared/schemas/src/api/public/get-zh-pack-edits.contract.ts
 * @purpose Hợp đồng công khai `get-zh-pack-edits`: GET /api/public/zh-pack-edits/:packKey — trả bản sửa/thêm/xoá mềm của quản trị cho 1 gói HSK/Ngữ pháp (hỗ trợ ETag → 304)
 * @exports getZhPackEditsContract
 * @reuses api/contract, zh/zh-pack-edit.schema
 * @standards SEC-01, SEC-24, ADR-0006
 * @change openspec/changes/add-admin-hsk-cms
 */
import { z } from "zod";
import { zhPackEditRowSchema, zhPackKeySchema } from "../../zh/zh-pack-edit.schema";
import { defineContract, none } from "../contract";

/** GET /api/public/zh-pack-edits/:packKey. */
export const getZhPackEditsContract = defineContract({
  action: "get-zh-pack-edits", method: "GET", path: "/api/public/zh-pack-edits/:packKey", auth: "public", status: 200,
  params: z.object({ packKey: zhPackKeySchema }).strict(),
  query: none,
  body: none,
  response: z.object({ packKey: zhPackKeySchema, version: z.string(), edits: z.array(zhPackEditRowSchema) }).strict(),
});
