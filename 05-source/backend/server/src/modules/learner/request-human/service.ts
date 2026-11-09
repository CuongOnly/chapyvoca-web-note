/**
 * @file 05-source/backend/server/src/modules/learner/request-human/service.ts
 * @purpose Học viên nhờ người hỗ trợ trong cuộc của mình
 * @exports run
 * @reuses core/db/with-request, ./db
 * @standards SEC-04, ADR-0018
 * @change openspec/changes/add-chapy-assistant
 */
import type { requestHumanContract } from "@classplay/schemas";
import type { AppDeps } from "../../../core/app/app-deps";
import type { AuthUser } from "../../../core/auth/auth-plugin";
import { withLearnerRequest } from "../../../core/db/with-request";
import type { RouteInput } from "../../../core/http/route-from-contract";
import { query } from "./db";

/** Gặp người hỗ trợ. */
export async function run(input: RouteInput<typeof requestHumanContract>, deps: AppDeps, user: AuthUser) {
  await withLearnerRequest(deps.pool, user.id, (tx) => query(tx, input.params.id));
  return { ok: true as const };
}
