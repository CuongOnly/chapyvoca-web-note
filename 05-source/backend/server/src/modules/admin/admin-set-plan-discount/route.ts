/**
 * @file 05-source/backend/server/src/modules/admin/admin-set-plan-discount/route.ts
 * @purpose Route `admin-set-plan-discount` (platform_admin)
 * @exports route
 * @reuses core/http/route-from-contract
 * @standards ADR-0006, ADR-0013
 * @change openspec/changes/admin-configure-plan-discounts
 */
import { adminSetPlanDiscountContract } from "@classplay/schemas";
import { adminRoute } from "../../../core/http/route-from-contract";
import { run } from "./service";

/** Route. */
export const route = adminRoute(adminSetPlanDiscountContract, run);
