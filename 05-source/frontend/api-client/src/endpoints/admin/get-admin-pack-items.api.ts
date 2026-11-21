/**
 * @file 05-source/frontend/api-client/src/endpoints/admin/get-admin-pack-items.api.ts
 * @purpose Lời gọi `get-admin-pack-items`: đọc danh sách phân trang 50 dòng/trang cho bảng quản trị gói HSK/Ngữ pháp
 * @exports getAdminPackItems
 * @reuses @classplay/schemas (getAdminPackItemsContract), http/request
 * @standards ADR-0006
 * @change openspec/changes/add-admin-hsk-cms
 */
import { getAdminPackItemsContract } from "@classplay/schemas";
import { request, type RequestOptions } from "../../http/request";

/** GET /api/admin/zh-packs/items. */
export function getAdminPackItems(query: { readonly packKey: string; readonly q?: string; readonly page?: number; readonly pageSize?: number }, opts?: RequestOptions) {
  const params: Record<string, string> = { packKey: query.packKey };
  if (query.q !== undefined && query.q !== "") params["q"] = query.q;
  if (query.page !== undefined) params["page"] = String(query.page);
  if (query.pageSize !== undefined) params["pageSize"] = String(query.pageSize);
  return request(getAdminPackItemsContract, { query: params }, opts);
}
