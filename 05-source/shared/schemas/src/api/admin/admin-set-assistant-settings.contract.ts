/**
 * @file 05-source/shared/schemas/src/api/admin/admin-set-assistant-settings.contract.ts
 * @purpose Hợp đồng `admin-set-assistant-settings`: quản trị lưu cài đặt trợ lý
 * @exports adminSetAssistantSettingsContract
 * @reuses api/contract, zh/support.schema
 * @standards SEC-01, SEC-07, ADR-0006, ADR-0018
 * @change openspec/changes/add-chapy-assistant
 */
import { z } from "zod";
import { assistantSettingsSchema } from "../../zh/support.schema";
import { defineContract, none } from "../contract";

/** POST /api/admin/assistant. */
export const adminSetAssistantSettingsContract = defineContract({
  action: "admin-set-assistant-settings", method: "POST", path: "/api/admin/assistant", auth: "admin", status: 200,
  params: none, query: none, body: assistantSettingsSchema,
  response: z.object({ ok: z.literal(true) }).strict(),
});
