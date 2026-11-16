/**
 * @file 05-source/backend/server/src/modules/billing/index.ts
 * @purpose Danh sách route của nhóm billing (một dòng mỗi hành động)
 * @exports billingModule
 * @reuses core/app/register-modules
 * @standards TS-07, CC-01
 * @change openspec/changes/add-paywall
 */
import type { RouteDef } from "../../core/http/route-from-contract";
import { route as sepayWebhook } from "./sepay-webhook/route";

/** Route của nhóm billing. */
export const billingModule: readonly RouteDef[] = [sepayWebhook];
