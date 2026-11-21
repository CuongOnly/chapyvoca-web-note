/**
 * @file 05-source/backend/server/src/modules/admin/export-pack-items/service.ts
 * @purpose Use-case `export-pack-items`: gộp gói tĩnh + bản sửa rồi xuất tệp .xlsx tải về
 * @exports run
 * @reuses core/db/with-request, core/zh-packs/{merge-pack,pack-xlsx}, ./db
 * @standards SEC-04, SEC-25
 * @change openspec/changes/add-admin-hsk-cms
 */
import { XLSX_TYPE, type exportPackItemsContract } from "@classplay/schemas";
import type { AppDeps } from "../../../core/app/app-deps";
import type { AuthUser } from "../../../core/auth/auth-plugin";
import { withAdminRequest } from "../../../core/db/with-request";
import { HttpError } from "../../../core/http/http-error";
import type { RouteInput } from "../../../core/http/route-from-contract";
import { loadBaseItems, mergePackItems } from "../../../core/zh-packs/merge-pack";
import { buildPackWorkbook } from "../../../core/zh-packs/pack-xlsx";
import { query } from "./db";

const UNAVAILABLE = 503;

/** Chạy `export-pack-items`. */
export async function run(input: RouteInput<typeof exportPackItemsContract>, deps: AppDeps, user: AuthUser) {
  const dir = deps.zhPacksDir ?? deps.assistant?.packsDir;
  if (!dir) throw new HttpError(UNAVAILABLE, "error.unavailable");
  const { packKey } = input.body;
  const [base, rows] = await Promise.all([
    loadBaseItems(dir, packKey),
    withAdminRequest(deps.pool, user.id, (tx) => query(tx, packKey)),
  ]);
  const merged = mergePackItems(packKey, base, rows.map((r) => ({ itemId: r.item_id, op: r.op, payload: r.payload })));
  const body = await buildPackWorkbook(packKey, merged.items);
  const filename = `${packKey.replaceAll(":", "-")}.xlsx`;
  return { filename, contentType: XLSX_TYPE, body };
}
