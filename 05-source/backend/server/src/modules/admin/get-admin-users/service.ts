/**
 * @file 05-source/backend/server/src/modules/admin/get-admin-users/service.ts
 * @purpose Người đã đăng ký cho quản trị (mới nhất trước, email đã che ở CSDL)
 * @exports run
 * @reuses core/db/with-request, ./db
 * @standards SEC-04, ADR-0006
 * @change openspec/changes/add-admin-activity
 */
import type { getAdminUsersContract } from "@classplay/schemas";
import type { AppDeps } from "../../../core/app/app-deps";
import type { AuthUser } from "../../../core/auth/auth-plugin";
import { withAdminRequest } from "../../../core/db/with-request";
import type { RouteInput } from "../../../core/http/route-from-contract";
import { query } from "./db";

const MAX_NAME = 120;
const MAX_EMAIL = 260;

/** Người dùng. */
export async function run(_i: RouteInput<typeof getAdminUsersContract>, deps: AppDeps, user: AuthUser) {
  const rows = await withAdminRequest(deps.pool, user.id, (tx) => query(tx));
  return {
    users: rows.map((r) => ({
      key: r.user_key, name: r.name.slice(0, MAX_NAME), maskedEmail: r.masked_email.slice(0, MAX_EMAIL), role: r.role, hskLevel: r.hsk_level, persona: r.persona,
      createdAt: r.created_at.toISOString(), google: r.google, lastSeenAt: r.last_seen_at ? r.last_seen_at.toISOString() : null, sessions: r.sessions, online: r.online, free: r.free, accessLastDay: r.access_last_day,
    })),
  };
}
