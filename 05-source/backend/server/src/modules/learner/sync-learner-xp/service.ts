/**
 * @file 05-source/backend/server/src/modules/learner/sync-learner-xp/service.ts
 * @purpose Học viên gửi lô XP lên tài khoản (CSDL kiểm vai trò, ngày, trần, trùng)
 * @exports run
 * @reuses core/db/with-request, ./db
 * @standards SEC-04, rule 6
 * @change openspec/changes/add-learner-league
 */
import type { syncLearnerXpContract } from "@classplay/schemas";
import type { AppDeps } from "../../../core/app/app-deps";
import type { AuthUser } from "../../../core/auth/auth-plugin";
import { withLearnerRequest } from "../../../core/db/with-request";
import type { RouteInput } from "../../../core/http/route-from-contract";
import { query } from "./db";

/** Ghi lô XP. */
export async function run(input: RouteInput<typeof syncLearnerXpContract>, deps: AppDeps, user: AuthUser) {
  const added = await withLearnerRequest(deps.pool, user.id, (tx) => query(tx, input.body.events));
  return { added };
}
