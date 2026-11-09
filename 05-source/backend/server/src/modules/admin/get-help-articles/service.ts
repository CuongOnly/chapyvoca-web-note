/**
 * @file 05-source/backend/server/src/modules/admin/get-help-articles/service.ts
 * @purpose Mọi bài hướng dẫn (cả bản nháp) cho quản trị
 * @exports run
 * @reuses core/db/with-request, core/assistant/support-rows
 * @standards SEC-04, ADR-0018
 * @change openspec/changes/add-chapy-assistant
 */
import type { getHelpArticlesContract } from "@classplay/schemas";
import type { AppDeps } from "../../../core/app/app-deps";
import { readHelp } from "../../../core/assistant/support-rows";
import type { AuthUser } from "../../../core/auth/auth-plugin";
import { withAdminRequest } from "../../../core/db/with-request";
import type { RouteInput } from "../../../core/http/route-from-contract";

/** Bài hướng dẫn. */
export async function run(_i: RouteInput<typeof getHelpArticlesContract>, deps: AppDeps, user: AuthUser) {
  return { articles: await withAdminRequest(deps.pool, user.id, (tx) => readHelp(tx)) };
}
