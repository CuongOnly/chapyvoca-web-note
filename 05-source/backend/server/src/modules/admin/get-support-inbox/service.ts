/**
 * @file 05-source/backend/server/src/modules/admin/get-support-inbox/service.ts
 * @purpose Hộp thư hỗ trợ của quản trị (lọc trạng thái) + số cuộc chưa đọc
 * @exports run
 * @reuses core/db/with-request, core/assistant/support-rows
 * @standards SEC-04, ADR-0018
 * @change openspec/changes/add-chapy-assistant
 */
import type { getSupportInboxContract } from "@classplay/schemas";
import type { AppDeps } from "../../../core/app/app-deps";
import { adminUnread, readThreads } from "../../../core/assistant/support-rows";
import type { AuthUser } from "../../../core/auth/auth-plugin";
import { withAdminRequest } from "../../../core/db/with-request";
import type { RouteInput } from "../../../core/http/route-from-contract";

/** Hộp thư. */
export async function run(input: RouteInput<typeof getSupportInboxContract>, deps: AppDeps, user: AuthUser) {
  const status = input.query.status === "all" ? null : input.query.status;
  return withAdminRequest(deps.pool, user.id, async (tx) => {
    return { threads: await readThreads(tx, "admin", status), unread: await adminUnread(tx) };
  });
}
