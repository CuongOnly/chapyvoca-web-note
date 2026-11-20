/**
 * @file 05-source/backend/server/src/modules/admin/get-admin-feedback/route.ts
 * @purpose Route `get-admin-feedback` (quản trị)
 * @exports route
 * @reuses core/http/route-from-contract
 * @standards ADR-0006
 * @change openspec/changes/add-launch-access
 */
import { getAdminFeedbackContract } from "@classplay/schemas";
import { adminRoute } from "../../../core/http/route-from-contract";
import { run } from "./service";

/** Route. */
export const route = adminRoute(getAdminFeedbackContract, run);
