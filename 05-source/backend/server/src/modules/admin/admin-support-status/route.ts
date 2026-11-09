/**
 * @file 05-source/backend/server/src/modules/admin/admin-support-status/route.ts
 * @purpose Route `admin-support-status` (quản trị)
 * @exports route
 * @reuses core/http/route-from-contract
 * @standards ADR-0006, ADR-0018
 * @change openspec/changes/add-chapy-assistant
 */
import { adminSupportStatusContract } from "@classplay/schemas";
import { adminRoute } from "../../../core/http/route-from-contract";
import { run } from "./service";

/** Route. */
export const route = adminRoute(adminSupportStatusContract, run);
