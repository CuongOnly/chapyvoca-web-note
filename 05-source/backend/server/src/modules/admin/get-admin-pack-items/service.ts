/**
 * @file 05-source/backend/server/src/modules/admin/get-admin-pack-items/service.ts
 * @purpose Use-case `get-admin-pack-items`: gộp gói tĩnh + bản sửa DB rồi lọc và phân trang nhẹ (≤ 100 dòng/trang) cho bảng Admin
 * @exports run
 * @reuses core/db/with-request, core/zh-packs/merge-pack, ./db
 * @standards SEC-04, PERFORMANCE
 * @change openspec/changes/add-admin-hsk-cms
 */
import type { getAdminPackItemsContract } from "@classplay/schemas";
import type { AppDeps } from "../../../core/app/app-deps";
import type { AuthUser } from "../../../core/auth/auth-plugin";
import { withAdminRequest } from "../../../core/db/with-request";
import { HttpError } from "../../../core/http/http-error";
import type { RouteInput } from "../../../core/http/route-from-contract";
import { filterAndPage, loadBaseItems, mergePackItems } from "../../../core/zh-packs/merge-pack";
import { query } from "./db";

const UNAVAILABLE = 503;

/** Chạy `get-admin-pack-items`. */
export async function run(input: RouteInput<typeof getAdminPackItemsContract>, deps: AppDeps, user: AuthUser) {
  const dir = deps.zhPacksDir ?? deps.assistant?.packsDir;
  if (!dir) throw new HttpError(UNAVAILABLE, "error.unavailable");
  const { packKey, q = "", page, pageSize } = input.query;
  const [base, rows] = await Promise.all([
    loadBaseItems(dir, packKey),
    withAdminRequest(deps.pool, user.id, (tx) => query(tx, packKey)),
  ]);
  const edits = rows.map((r) => ({ itemId: r.item_id, op: r.op, payload: r.payload }));
  const merged = mergePackItems(packKey, base, edits, true); // mục đã xoá vẫn hiện để quản trị khôi phục
  const paged = filterAndPage(merged.items, q, page, pageSize);
  return { packKey, total: paged.total, editedCount: merged.editedCount, deletedCount: merged.deletedCount, page, pageSize, items: paged.items };
}
