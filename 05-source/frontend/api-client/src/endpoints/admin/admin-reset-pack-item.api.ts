/**
 * @file 05-source/frontend/api-client/src/endpoints/admin/admin-reset-pack-item.api.ts
 * @purpose Lời gọi `admin-reset-pack-item`: khôi phục 1 mục về bản gốc gói tĩnh
 * @exports adminResetPackItem
 * @reuses @classplay/schemas (adminResetPackItemContract), http/request
 * @standards ADR-0006
 * @change openspec/changes/add-admin-hsk-cms
 */
import { adminResetPackItemContract } from "@classplay/schemas";
import { request, type RequestOptions } from "../../http/request";

/** POST /api/admin/zh-packs/items/reset. */
export function adminResetPackItem(body: { readonly packKey: string; readonly itemId: number }, opts?: RequestOptions) {
  return request(adminResetPackItemContract, { body }, opts);
}
