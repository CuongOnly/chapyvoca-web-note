/**
 * @file 05-source/frontend/api-client/src/endpoints/admin/admin-set-assistant-settings.api.ts
 * @purpose Gọi POST /api/admin/assistant qua request() chung (kiểm Zod hai chiều, lỗi → Result)
 * @exports adminSetAssistantSettings
 * @reuses http/request, schemas (adminSetAssistantSettingsContract)
 * @standards CC-05, ADR-0018
 * @change openspec/changes/add-chapy-assistant
 */
import { adminSetAssistantSettingsContract } from "@classplay/schemas";
import { request, type RequestInput, type RequestOptions } from "../../http/request";

/** POST /api/admin/assistant. */
export function adminSetAssistantSettings(input: RequestInput, options: RequestOptions = {}) {
  return request(adminSetAssistantSettingsContract, input, options);
}
