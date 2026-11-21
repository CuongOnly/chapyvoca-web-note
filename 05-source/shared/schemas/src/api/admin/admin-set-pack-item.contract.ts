/**
 * @file 05-source/shared/schemas/src/api/admin/admin-set-pack-item.contract.ts
 * @purpose Hợp đồng `admin-set-pack-item`: POST /api/admin/zh-packs/items — thêm mới (itemId null), sửa ('upsert') hoặc xoá mềm ('delete') 1 mục trong gói HSK/Ngữ pháp
 * @exports adminSetPackItemContract
 * @reuses api/contract, zh/zh-pack-edit.schema
 * @standards SEC-01, SEC-04, ADR-0006
 * @change openspec/changes/add-admin-hsk-cms
 */
import { z } from "zod";
import { zhPackKeySchema, zhPackPayloadSchema } from "../../zh/zh-pack-edit.schema";
import { defineContract, none } from "../contract";

/** POST /api/admin/zh-packs/items. */
export const adminSetPackItemContract = defineContract({
  action: "admin-set-pack-item", method: "POST", path: "/api/admin/zh-packs/items", auth: "admin", status: 200,
  params: none,
  query: none,
  body: z.object({
    packKey: zhPackKeySchema,
    itemId: z.number().int().nonnegative().nullable(),
    op: z.enum(["upsert", "delete"]),
    payload: zhPackPayloadSchema.optional(),
  }).strict(),
  response: z.object({ packKey: zhPackKeySchema, itemId: z.number().int().nonnegative(), op: z.enum(["upsert", "delete"]) }).strict(),
});
