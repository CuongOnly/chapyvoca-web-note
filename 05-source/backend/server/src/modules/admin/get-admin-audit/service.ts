/**
 * @file 05-source/backend/server/src/modules/admin/get-admin-audit/service.ts
 * @purpose Use-case `get-admin-audit`: chạy db.ts trong withAdminRequest (CSDL kiểm platform_admin) rồi định hình phản hồi. Không SQL, không HTTP.
 * @exports run
 * @reuses core/db/with-request
 * @standards CC-04, CC-08, CC-12, SEC-04
 * @change openspec/changes/add-admin-console
 */
import { iso } from "../../../core/http/iso";
import type { AppDeps } from "../../../core/app/app-deps";
import type { AuthUser } from "../../../core/auth/auth-plugin";
import { withAdminRequest } from "../../../core/db/with-request";
import type { RouteInput } from "../../../core/http/route-from-contract";
import type { getAdminAuditContract } from "@classplay/schemas";
import { query } from "./db";

/** Chạy `get-admin-audit`. */
export async function run(_input: RouteInput<typeof getAdminAuditContract>, deps: AppDeps, user: AuthUser) {
  const out = await withAdminRequest(deps.pool, user.id, (tx) => query(tx));
  return ((rows) => ({ entries: rows.map((r) => ({ id: r.id, actor: r.actor, action: r.action, target: r.target, at: iso(r.at) ?? "" })) }))(out);
}
