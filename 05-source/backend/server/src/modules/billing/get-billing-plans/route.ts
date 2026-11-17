/**
 * @file 05-source/backend/server/src/modules/billing/get-billing-plans/route.ts
 * @purpose Route `get-billing-plans` (công khai)
 * @exports route
 * @reuses core/http/route-from-contract
 * @standards ADR-0006
 * @change openspec/changes/add-paywall
 */
import { getBillingPlansContract } from "@classplay/schemas";
import { publicRoute } from "../../../core/http/route-from-contract";
import { run } from "./service";

/** Route. */
export const route = publicRoute(getBillingPlansContract, run);
