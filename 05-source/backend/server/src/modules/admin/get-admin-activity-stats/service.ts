/**
 * @file 05-source/backend/server/src/modules/admin/get-admin-activity-stats/service.ts
 * @purpose Số liệu hoạt động tổng cho quản trị
 * @exports run
 * @reuses core/db/with-request, ./db
 * @standards SEC-04, ADR-0006
 * @change openspec/changes/add-admin-activity
 */
import type { getAdminActivityStatsContract } from "@classplay/schemas";
import type { AppDeps } from "../../../core/app/app-deps";
import type { AuthUser } from "../../../core/auth/auth-plugin";
import { withAdminRequest } from "../../../core/db/with-request";
import type { RouteInput } from "../../../core/http/route-from-contract";
import { query } from "./db";

const EMPTY = { online: 0, users: 0, learners: 0, new_today: 0, new_7d: 0, sessions_today: 0 };

/** Số liệu. */
export async function run(_i: RouteInput<typeof getAdminActivityStatsContract>, deps: AppDeps, user: AuthUser) {
  const r = (await withAdminRequest(deps.pool, user.id, (tx) => query(tx))) ?? EMPTY;
  return { online: r.online, users: r.users, learners: r.learners, newToday: r.new_today, new7d: r.new_7d, sessionsToday: r.sessions_today };
}
