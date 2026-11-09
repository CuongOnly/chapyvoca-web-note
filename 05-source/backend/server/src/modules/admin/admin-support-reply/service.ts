/**
 * @file 05-source/backend/server/src/modules/admin/admin-support-reply/service.ts
 * @purpose Quản trị trả lời trong cuộc
 * @exports run
 * @reuses core/db/with-request, ./db
 * @standards SEC-04, ADR-0018
 * @change openspec/changes/add-chapy-assistant
 */
import type { adminSupportReplyContract } from "@classplay/schemas";
import type { AppDeps } from "../../../core/app/app-deps";
import type { AuthUser } from "../../../core/auth/auth-plugin";
import { withAdminRequest } from "../../../core/db/with-request";
import type { RouteInput } from "../../../core/http/route-from-contract";
import { query } from "./db";

/** Quản trị trả lời trong cuộc. */
export async function run(input: RouteInput<typeof adminSupportReplyContract>, deps: AppDeps, user: AuthUser) {
  await withAdminRequest(deps.pool, user.id, (tx) => query(tx, input.params.id, input.body.body));
  return { ok: true as const };
}
