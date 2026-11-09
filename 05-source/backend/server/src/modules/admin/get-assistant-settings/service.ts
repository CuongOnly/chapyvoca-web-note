/**
 * @file 05-source/backend/server/src/modules/admin/get-assistant-settings/service.ts
 * @purpose Cài đặt trợ lý + máy chủ đã có khoá AI chưa (không bao giờ trả khoá)
 * @exports run
 * @reuses core/db/with-request, modules/learner/ask-chapy/db (readSettings)
 * @standards SEC-04, ADR-0018
 * @change openspec/changes/add-chapy-assistant
 */
import type { getAssistantSettingsContract } from "@classplay/schemas";
import type { AppDeps } from "../../../core/app/app-deps";
import type { AuthUser } from "../../../core/auth/auth-plugin";
import { withAdminRequest } from "../../../core/db/with-request";
import type { RouteInput } from "../../../core/http/route-from-contract";
import { readSettings } from "../../learner/ask-chapy/db";

/** Cài đặt. */
export async function run(_i: RouteInput<typeof getAssistantSettingsContract>, deps: AppDeps, user: AuthUser) {
  const s = await withAdminRequest(deps.pool, user.id, (tx) => readSettings(tx));
  return { enabled: s.enabled, model: s.model, extra: s.extra, dailyQuota: s.dailyQuota, aiConfigured: Boolean(deps.assistant?.apiKey) };
}
