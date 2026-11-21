/**
 * @file 05-source/shared/schemas/src/api/admin/get-admin-pack-items.contract.ts
 * @purpose Hợp đồng `get-admin-pack-items`: GET /api/admin/zh-packs/items — liệt kê bảng phân trang nhẹ (≤ 100 dòng/trang) các mục đã gộp (gói tĩnh + bản sửa DB) theo packKey + từ khoá lọc
 * @exports getAdminPackItemsContract
 * @reuses api/contract, zh/zh-pack-edit.schema
 * @standards SEC-01, SEC-04, ADR-0006
 * @change openspec/changes/add-admin-hsk-cms
 */
import { z } from "zod";
import { zhPackItemSchema, zhPackKeySchema } from "../../zh/zh-pack-edit.schema";
import { defineContract, none } from "../contract";

/** GET /api/admin/zh-packs/items. */
export const getAdminPackItemsContract = defineContract({
  action: "get-admin-pack-items", method: "GET", path: "/api/admin/zh-packs/items", auth: "admin", status: 200,
  params: none,
  query: z.object({
    packKey: zhPackKeySchema,
    q: z.string().max(120).optional(),
    page: z.coerce.number().int().min(1).max(500).default(1),
    pageSize: z.coerce.number().int().min(10).max(100).default(50),
  }).strict(),
  body: none,
  response: z.object({
    packKey: zhPackKeySchema,
    total: z.number().int().nonnegative(),
    editedCount: z.number().int().nonnegative(),
    deletedCount: z.number().int().nonnegative(),
    page: z.number().int().min(1),
    pageSize: z.number().int().min(10),
    items: z.array(zhPackItemSchema),
  }).strict(),
});
