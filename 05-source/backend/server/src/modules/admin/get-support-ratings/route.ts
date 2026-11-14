/**
 * @file 05-source/backend/server/src/modules/admin/get-support-ratings/route.ts
 * @purpose Route `get-support-ratings`
 * @exports route
 * @reuses core/http/route-from-contract
 * @standards ADR-0006, ADR-0018
 * @change openspec/changes/add-support-rating
 */
import { getSupportRatingsContract } from "@classplay/schemas";
import { adminRoute } from "../../../core/http/route-from-contract";
import { run } from "./service";

/** Route. */
export const route = adminRoute(getSupportRatingsContract, run);
