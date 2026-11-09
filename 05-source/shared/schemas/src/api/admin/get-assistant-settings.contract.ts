/**
 * @file 05-source/shared/schemas/src/api/admin/get-assistant-settings.contract.ts
 * @purpose Hợp đồng `get-assistant-settings`: cài đặt trợ lý + máy chủ đã có khoá AI chưa (không bao giờ trả khoá)
 * @exports getAssistantSettingsContract
 * @reuses api/contract, zh/support.schema
 * @standards SEC-01, SEC-07, ADR-0006, ADR-0018
 * @change openspec/changes/add-chapy-assistant
 */
import { z } from "zod";
import { assistantSettingsSchema } from "../../zh/support.schema";
import { defineContract, none } from "../contract";

/** GET /api/admin/assistant. */
export const getAssistantSettingsContract = defineContract({
  action: "get-assistant-settings", method: "GET", path: "/api/admin/assistant", auth: "admin", status: 200,
  params: none, query: none, body: none,
  response: assistantSettingsSchema.extend({ aiConfigured: z.boolean() }).strict(),
});
