/**
 * @file 05-source/backend/server/src/modules/admin/get-admin-sessions/route.ts
 * @purpose Route `get-admin-sessions`
 * @exports route
 * @reuses core/http/route-from-contract
 * @standards ADR-0006
 * @change openspec/changes/add-admin-activity
 */
import { getAdminSessionsContract } from "@classplay/schemas";
import { adminRoute } from "../../../core/http/route-from-contract";
import { run } from "./service";

/** Route. */
export const route = adminRoute(getAdminSessionsContract, run);
