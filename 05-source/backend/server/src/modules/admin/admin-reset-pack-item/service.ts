/**
 * @file 05-source/backend/server/src/modules/admin/admin-reset-pack-item/service.ts
 * @purpose Use-case `admin-reset-pack-item`: khôi phục 1 mục về bản gốc trong gói tĩnh (xoá bản ghi đè)
 * @exports run
 * @reuses core/db/with-request, ./db
 * @standards SEC-04
 * @change openspec/changes/add-admin-hsk-cms
 */
import type { adminResetPackItemContract } from "@classplay/schemas";
import type { AppDeps } from "../../../core/app/app-deps";
import type { AuthUser } from "../../../core/auth/auth-plugin";
import { withAdminRequest } from "../../../core/db/with-request";
import type { RouteInput } from "../../../core/http/route-from-contract";
import { query } from "./db";

/** Chạy `admin-reset-pack-item`. */
export async function run(input: RouteInput<typeof adminResetPackItemContract>, deps: AppDeps, user: AuthUser) {
  await withAdminRequest(deps.pool, user.id, (tx) => query(tx, input.body.packKey, input.body.itemId));
  return { ok: true as const };
}
