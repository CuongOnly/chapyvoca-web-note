/**
 * @file 05-source/backend/server/src/modules/admin/admin-delete-word/service.ts
 * @purpose Chạy `admin-delete-word` trong giao dịch quản trị (begin_admin_request trước)
 * @exports run
 * @reuses core/db/with-request, admin-delete-word/db
 * @standards SEC-04, ADR-0006
 * @change openspec/changes/zh-learning-plus
 */
import type { adminDeleteWordContract } from "@classplay/schemas";
import type { AppDeps } from "../../../core/app/app-deps";
import type { AuthUser } from "../../../core/auth/auth-plugin";
import { withAdminRequest } from "../../../core/db/with-request";
import type { RouteInput } from "../../../core/http/route-from-contract";
import { invalidateZhWords } from "../../../core/cache/zh-words-cache";
import { query } from "./db";

/** Chạy `admin-delete-word`. */
export async function run(input: RouteInput<typeof adminDeleteWordContract>, deps: AppDeps, user: AuthUser) {
  await withAdminRequest(deps.pool, user.id, (tx) => query(tx, input.body));
  invalidateZhWords(); // danh sách công khai thấy ngay
  return { ok: true as const };
}
