/**
 * @file 05-source/backend/server/src/modules/billing/get-my-access/route.ts
 * @purpose Route `get-my-access` (học viên)
 * @exports route
 * @reuses core/http/route-from-contract
 * @standards ADR-0006
 * @change openspec/changes/add-paywall
 */
import { getMyAccessContract } from "@classplay/schemas";
import { learnerRoute } from "../../../core/http/route-from-contract";
import { run } from "./service";

/** Route. */
export const route = learnerRoute(getMyAccessContract, run);
