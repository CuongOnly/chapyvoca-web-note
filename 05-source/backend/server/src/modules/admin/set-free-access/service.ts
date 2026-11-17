/**
 * @file 05-source/backend/server/src/modules/admin/set-free-access/service.ts
 * @purpose Bật/tắt "Dùng miễn phí" cho một học viên trong phiên quản trị (lý do + nhật ký do api.set_free_access lo)
 * @exports run
 * @reuses core/db/with-request (withAdminRequest), ./db
 * @standards SEC-04, ADR-0019 §7
 * @change openspec/changes/add-paywall
 */
import type { setFreeAccessContract } from "@classplay/schemas";
import type { AppDeps } from "../../../core/app/app-deps";
import type { AuthUser } from "../../../core/auth/auth-plugin";
import { withAdminRequest } from "../../../core/db/with-request";
import type { RouteInput } from "../../../core/http/route-from-contract";
import { query } from "./db";

/** Chạy `set-free-access`. */
export async function run(input: RouteInput<typeof setFreeAccessContract>, deps: AppDeps, user: AuthUser) {
  const { user: target, on, reason } = input.body;
  const free = await withAdminRequest(deps.pool, user.id, (tx) => query(tx, target, on, reason));
  return { free };
}
