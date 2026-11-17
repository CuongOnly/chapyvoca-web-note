/**
 * @file 05-source/backend/server/src/modules/billing/create-billing-order/route.ts
 * @purpose Route `create-billing-order` (học viên)
 * @exports route
 * @reuses core/http/route-from-contract
 * @standards ADR-0006
 * @change openspec/changes/add-paywall
 */
import { createBillingOrderContract } from "@classplay/schemas";
import { learnerRoute } from "../../../core/http/route-from-contract";
import { run } from "./service";

/** Route. */
export const route = learnerRoute(createBillingOrderContract, run);
