/**
 * @file 05-source/backend/server/src/modules/billing/index.ts
 * @purpose Danh sách route của nhóm billing (một dòng mỗi hành động)
 * @exports billingModule
 * @reuses core/app/register-modules
 * @standards TS-07, CC-01
 * @change openspec/changes/add-paywall
 */
import type { RouteDef } from "../../core/http/route-from-contract";
import { route as createBillingOrder } from "./create-billing-order/route";
import { route as getBillingOrder } from "./get-billing-order/route";
import { route as getBillingPlans } from "./get-billing-plans/route";
import { route as getMyAccess } from "./get-my-access/route";
import { route as sepayWebhook } from "./sepay-webhook/route";
import { route as createGift } from "./create-gift/route";
import { route as getGift } from "./get-gift/route";

/** Route của nhóm billing. */
export const billingModule: readonly RouteDef[] = [sepayWebhook, getBillingPlans, createBillingOrder, getBillingOrder, getMyAccess, createGift, getGift];
