/**
 * @file 05-source/backend/server/src/modules/admin/admin-delete-help-article/service.ts
 * @purpose Quản trị xoá bài hướng dẫn (xoá đệm tri thức)
 * @exports run
 * @reuses core/db/with-request, ./db
 * @standards SEC-04, ADR-0018
 * @change openspec/changes/add-chapy-assistant
 */
import type { adminDeleteHelpArticleContract } from "@classplay/schemas";
import type { AppDeps } from "../../../core/app/app-deps";
import { invalidateHelp } from "../../../core/assistant/knowledge-cache";
import type { AuthUser } from "../../../core/auth/auth-plugin";
import { withAdminRequest } from "../../../core/db/with-request";
import type { RouteInput } from "../../../core/http/route-from-contract";
import { query } from "./db";

/** Quản trị xoá bài hướng dẫn (xoá đệm tri thức). */
export async function run(input: RouteInput<typeof adminDeleteHelpArticleContract>, deps: AppDeps, user: AuthUser) {
  await withAdminRequest(deps.pool, user.id, (tx) => query(tx, input.body.id));
  invalidateHelp();
  return { ok: true as const };
}
