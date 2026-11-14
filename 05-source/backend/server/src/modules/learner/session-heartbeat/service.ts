/**
 * @file 05-source/backend/server/src/modules/learner/session-heartbeat/service.ts
 * @purpose Học viên còn hoạt động: cập nhật phiên của chính mình (không có id phiên → bỏ qua)
 * @exports run
 * @reuses core/db/with-request, ./db
 * @standards SEC-04, ADR-0006
 * @change openspec/changes/add-admin-activity
 */
import type { sessionHeartbeatContract } from "@classplay/schemas";
import type { AppDeps } from "../../../core/app/app-deps";
import type { AuthUser } from "../../../core/auth/auth-plugin";
import { withLearnerRequest } from "../../../core/db/with-request";
import type { RouteInput } from "../../../core/http/route-from-contract";
import { query } from "./db";

/** Báo còn hoạt động. */
export async function run(_i: RouteInput<typeof sessionHeartbeatContract>, deps: AppDeps, user: AuthUser) {
  if (user.sessionId) await withLearnerRequest(deps.pool, user.id, (tx) => query(tx, user.sessionId ?? ""));
  return { ok: true as const };
}
