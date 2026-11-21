/**
 * @file 05-source/shared/schemas/src/api/admin/admin-reset-pack-item.contract.ts
 * @purpose Hợp đồng `admin-reset-pack-item`: POST /api/admin/zh-packs/items/reset — xoá bản ghi đè để khôi phục 1 mục về bản gốc
 * @exports adminResetPackItemContract
 * @reuses api/contract, zh/zh-pack-edit.schema
 * @standards SEC-01, SEC-04, ADR-0006
 * @change openspec/changes/add-admin-hsk-cms
 */
import { z } from "zod";
import { zhPackKeySchema } from "../../zh/zh-pack-edit.schema";
import { defineContract, none } from "../contract";

/** POST /api/admin/zh-packs/items/reset. */
export const adminResetPackItemContract = defineContract({
  action: "admin-reset-pack-item", method: "POST", path: "/api/admin/zh-packs/items/reset", auth: "admin", status: 200,
  params: none,
  query: none,
  body: z.object({ packKey: zhPackKeySchema, itemId: z.number().int().nonnegative() }).strict(),
  response: z.object({ ok: z.literal(true) }).strict(),
});
