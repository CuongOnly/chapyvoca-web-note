/**
 * @file 05-source/backend/server/src/modules/admin/get-admin-career/route.ts
 * @purpose Route `get-admin-career` (quản trị)
 * @exports route
 * @reuses core/http/route-from-contract
 * @standards ADR-0006
 * @change openspec/changes/add-career-content
 */
import { getAdminCareerContract } from "@classplay/schemas";
import { adminRoute } from "../../../core/http/route-from-contract";
import { run } from "./service";

/** Route. */
export const route = adminRoute(getAdminCareerContract, run);
