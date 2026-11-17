/**
 * @file 05-source/backend/server/src/modules/learner/get-learner-progress/service.ts
 * @purpose Kéo một trang tiến độ học của chính học viên
 * @exports run
 * @reuses core/db/with-request, ./db
 * @standards SEC-04
 * @change openspec/changes/add-progress-sync
 */
import type { getLearnerProgressContract } from "@classplay/schemas";
import type { AppDeps } from "../../../core/app/app-deps";
import type { AuthUser } from "../../../core/auth/auth-plugin";
import { withLearnerRequest } from "../../../core/db/with-request";
import type { RouteInput } from "../../../core/http/route-from-contract";
import { query } from "./db";

/** Một trang tiến độ. */
export function run(input: RouteInput<typeof getLearnerProgressContract>, deps: AppDeps, user: AuthUser) {
  return withLearnerRequest(deps.pool, user.id, (tx) => query(tx, input.query.afterKind, input.query.afterId));
}
