/**
 * @file 05-source/backend/server/src/modules/learner/sync-learner-progress/service.ts
 * @purpose Học viên gửi lô tiến độ học lên tài khoản (CSDL kiểm vai trò, gộp nhiều máy)
 * @exports run
 * @reuses core/db/with-request, ./db
 * @standards SEC-04
 * @change openspec/changes/add-progress-sync
 */
import type { syncLearnerProgressContract } from "@classplay/schemas";
import type { AppDeps } from "../../../core/app/app-deps";
import type { AuthUser } from "../../../core/auth/auth-plugin";
import { withLearnerRequest } from "../../../core/db/with-request";
import type { RouteInput } from "../../../core/http/route-from-contract";
import { query } from "./db";

/** Ghi lô tiến độ. */
export async function run(input: RouteInput<typeof syncLearnerProgressContract>, deps: AppDeps, user: AuthUser) {
  const saved = await withLearnerRequest(deps.pool, user.id, (tx) => query(tx, input.body.rows));
  return { saved };
}
