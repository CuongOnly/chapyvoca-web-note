/**
 * @file 05-source/backend/server/src/modules/admin/admin-set-assistant-settings/service.ts
 * @purpose Quản trị lưu cài đặt trợ lý
 * @exports run
 * @reuses core/db/with-request, ./db
 * @standards SEC-04, ADR-0018
 * @change openspec/changes/add-chapy-assistant
 */
import type { adminSetAssistantSettingsContract } from "@classplay/schemas";
import type { AppDeps } from "../../../core/app/app-deps";
import type { AuthUser } from "../../../core/auth/auth-plugin";
import { withAdminRequest } from "../../../core/db/with-request";
import type { RouteInput } from "../../../core/http/route-from-contract";
import { query } from "./db";

/** Quản trị lưu cài đặt trợ lý. */
export async function run(input: RouteInput<typeof adminSetAssistantSettingsContract>, deps: AppDeps, user: AuthUser) {
  await withAdminRequest(deps.pool, user.id, (tx) => query(tx, input.body));
  return { ok: true as const };
}
