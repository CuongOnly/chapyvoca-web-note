/**
 * @file 05-source/backend/server/src/modules/learner/complete-section/service.ts
 * @purpose Học viên hoàn thành một phần (một lần, thưởng 20 XP lần đầu)
 * @exports run
 * @reuses core/db/with-request, ./db
 * @standards SEC-04, rule 6
 * @change openspec/changes/add-learner-league
 */
import type { completeSectionContract } from "@classplay/schemas";
import type { AppDeps } from "../../../core/app/app-deps";
import type { AuthUser } from "../../../core/auth/auth-plugin";
import { withLearnerRequest } from "../../../core/db/with-request";
import type { RouteInput } from "../../../core/http/route-from-contract";
import { query } from "./db";

/** Ghi phần đã xong. */
export async function run(input: RouteInput<typeof completeSectionContract>, deps: AppDeps, user: AuthUser) {
  const first = await withLearnerRequest(deps.pool, user.id, (tx) => query(tx, input.body.level, input.body.topic));
  return { first };
}
