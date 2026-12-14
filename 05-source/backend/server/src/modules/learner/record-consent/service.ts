/**
 * @file 05-source/backend/server/src/modules/learner/record-consent/service.ts
 * @purpose Chạy `record-consent` trong giao dịch học viên
 * @exports run
 * @reuses core/db/with-request, record-consent/db
 * @standards SEC-04
 * @change openspec/changes/add-learner-privacy-rights
 */
import type { recordConsentContract } from "@classplay/schemas";
import type { AppDeps } from "../../../core/app/app-deps";
import type { AuthUser } from "../../../core/auth/auth-plugin";
import { withLearnerRequest } from "../../../core/db/with-request";
import type { RouteInput } from "../../../core/http/route-from-contract";
import { query } from "./db";

/** Chạy `record-consent`. */
export async function run(input: RouteInput<typeof recordConsentContract>, deps: AppDeps, user: AuthUser) {
  await withLearnerRequest(deps.pool, user.id, (tx) => query(tx, input.body.purpose, input.body.policyVersion));
  return { ok: true as const };
}
