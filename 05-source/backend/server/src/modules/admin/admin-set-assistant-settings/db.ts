/**
 * @file 05-source/backend/server/src/modules/admin/admin-set-assistant-settings/db.ts
 * @purpose Gọi api.admin_set_assistant_settings
 * @exports query
 * @reuses core/db/call-function
 * @standards SQL-07
 * @change openspec/changes/add-chapy-assistant
 */
import type { AssistantSettings } from "@classplay/schemas";
import { z } from "zod";
import { callFunction } from "../../../core/db/call-function";
import type { Tx } from "../../../core/db/with-request";

/** Gọi api.admin_set_assistant_settings. */
export async function query(tx: Tx, s: AssistantSettings): Promise<void> {
  await callFunction(tx, "select api.admin_set_assistant_settings($1, $2, $3, $4) as v", [s.enabled, s.model, s.extra, s.dailyQuota], z.unknown());
}
