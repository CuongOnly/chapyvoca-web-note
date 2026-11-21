/**
 * @file 05-source/frontend/api-client/src/endpoints/admin/admin-set-pack-item.api.ts
 * @purpose Lời gọi `admin-set-pack-item`: thêm/sửa/xoá mềm 1 mục trong gói HSK/Ngữ pháp
 * @exports adminSetPackItem
 * @reuses @classplay/schemas (adminSetPackItemContract), http/request
 * @standards ADR-0006
 * @change openspec/changes/add-admin-hsk-cms
 */
import { adminSetPackItemContract, type ZhPackPayload } from "@classplay/schemas";
import { request, type RequestOptions } from "../../http/request";

/** POST /api/admin/zh-packs/items. */
export function adminSetPackItem(body: { readonly packKey: string; readonly itemId: number | null; readonly op: "upsert" | "delete"; readonly payload?: ZhPackPayload }, opts?: RequestOptions) {
  return request(adminSetPackItemContract, { body }, opts);
}
