/**
 * @file 05-source/frontend/api-client/src/endpoints/admin/get-assistant-settings.api.ts
 * @purpose Gọi GET /api/admin/assistant qua request() chung (kiểm Zod hai chiều, lỗi → Result)
 * @exports getAssistantSettings
 * @reuses http/request, schemas (getAssistantSettingsContract)
 * @standards CC-05, ADR-0018
 * @change openspec/changes/add-chapy-assistant
 */
import { getAssistantSettingsContract } from "@classplay/schemas";
import { request, type RequestInput, type RequestOptions } from "../../http/request";

/** GET /api/admin/assistant. */
export function getAssistantSettings(input: RequestInput = {}, options: RequestOptions = {}) {
  return request(getAssistantSettingsContract, input, options);
}
