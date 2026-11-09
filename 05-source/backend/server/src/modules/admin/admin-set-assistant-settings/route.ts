/**
 * @file 05-source/backend/server/src/modules/admin/admin-set-assistant-settings/route.ts
 * @purpose Route `admin-set-assistant-settings` (quản trị)
 * @exports route
 * @reuses core/http/route-from-contract
 * @standards ADR-0006, ADR-0018
 * @change openspec/changes/add-chapy-assistant
 */
import { adminSetAssistantSettingsContract } from "@classplay/schemas";
import { adminRoute } from "../../../core/http/route-from-contract";
import { run } from "./service";

/** Route. */
export const route = adminRoute(adminSetAssistantSettingsContract, run);
