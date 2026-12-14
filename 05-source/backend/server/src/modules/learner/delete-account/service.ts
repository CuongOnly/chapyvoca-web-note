/**
 * @file 05-source/backend/server/src/modules/learner/delete-account/service.ts
 * @purpose Chạy `delete-account`: xoá toàn bộ dữ liệu học viên trong schema app rồi xoá tài khoản đăng nhập Better Auth (chỉ role = 'learner')
 * @exports run
 * @reuses core/db/with-request, delete-account/db
 * @standards SEC-04 (chỉ học viên chính chủ, không bao giờ chạm admin/teacher)
 * @change openspec/changes/add-learner-privacy-rights
 */
import type { deleteAccountContract } from "@classplay/schemas";
import type { AppDeps } from "../../../core/app/app-deps";
import type { AuthUser } from "../../../core/auth/auth-plugin";
import { withLearnerRequest } from "../../../core/db/with-request";
import type { RouteInput } from "../../../core/http/route-from-contract";
import { query } from "./db";

/** Chạy `delete-account`. */
export async function run(_input: RouteInput<typeof deleteAccountContract>, deps: AppDeps, user: AuthUser) {
  await withLearnerRequest(deps.pool, user.id, (tx) => query(tx));
  await deps.deleteLearnerAuth?.(user.id);
  return { deleted: true as const };
}
