/**
 * @file 05-source/backend/server/src/modules/admin/admin-reset-career/route.ts
 * @purpose Route `admin-reset-career` (quản trị)
 * @exports route
 * @reuses core/http/route-from-contract
 * @standards ADR-0006
 * @change openspec/changes/add-career-content
 */
import { adminResetCareerContract } from "@classplay/schemas";
import { adminRoute } from "../../../core/http/route-from-contract";
import { run } from "./service";

/** Route. */
export const route = adminRoute(adminResetCareerContract, run);
