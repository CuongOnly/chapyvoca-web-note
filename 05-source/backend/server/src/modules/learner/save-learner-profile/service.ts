/**
 * @file 05-source/backend/server/src/modules/learner/save-learner-profile/service.ts
 * @purpose Học viên lưu hồ sơ của chính mình (thân đã kiểm Zod; CSDL kiểm lại vai trò + CHECK)
 * @exports run
 * @reuses core/db/with-request (withLearnerRequest), ./db
 * @standards SEC-04, SEC-07, ADR-0017
 * @change openspec/changes/add-google-sign-in
 */
import type { saveLearnerProfileContract } from "@classplay/schemas";
import type { AppDeps } from "../../../core/app/app-deps";
import type { AuthUser } from "../../../core/auth/auth-plugin";
import { withLearnerRequest } from "../../../core/db/with-request";
import type { RouteInput } from "../../../core/http/route-from-contract";
import { query } from "./db";

/** Lưu hồ sơ. */
export async function run(input: RouteInput<typeof saveLearnerProfileContract>, deps: AppDeps, user: AuthUser) {
  await withLearnerRequest(deps.pool, user.id, (tx) => query(tx, input.body));
  return { ok: true as const };
}
