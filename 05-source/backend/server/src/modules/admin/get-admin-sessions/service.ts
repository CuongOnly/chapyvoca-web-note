/**
 * @file 05-source/backend/server/src/modules/admin/get-admin-sessions/service.ts
 * @purpose Lịch sử phiên mới nhất cho quản trị (300 phiên)
 * @exports run
 * @reuses core/db/with-request, ./db
 * @standards SEC-04, ADR-0006
 * @change openspec/changes/add-admin-activity
 */
import type { getAdminSessionsContract } from "@classplay/schemas";
import type { AppDeps } from "../../../core/app/app-deps";
import type { AuthUser } from "../../../core/auth/auth-plugin";
import { withAdminRequest } from "../../../core/db/with-request";
import type { RouteInput } from "../../../core/http/route-from-contract";
import { query } from "./db";

const MAX_NAME = 120;

/** Lịch sử phiên. */
export async function run(_i: RouteInput<typeof getAdminSessionsContract>, deps: AppDeps, user: AuthUser) {
  const rows = await withAdminRequest(deps.pool, user.id, (tx) => query(tx));
  return {
    sessions: rows.map((r) => ({
      id: r.id, name: r.name.slice(0, MAX_NAME), role: r.role, method: r.method, startedAt: r.started_at.toISOString(), endedAt: r.ended_at ? r.ended_at.toISOString() : null,
      lastSeenAt: r.last_seen_at.toISOString(), seconds: Math.max(0, r.seconds), state: r.state,
    })),
  };
}
