/**
 * @file 05-source/backend/server/src/modules/billing/sepay-webhook/route.ts
 * @purpose Route `sepay-webhook` (máy-với-máy: khoá API Key kiểm ở core/billing/webhook-key, miễn kiểm Origin)
 * @exports route
 * @reuses core/http/route-from-contract
 * @standards ADR-0006, ADR-0019 §3
 * @change openspec/changes/add-paywall
 */
import { sepayWebhookContract } from "@classplay/schemas";
import { publicRoute } from "../../../core/http/route-from-contract";
import { run } from "./service";

/** Route. */
export const route = publicRoute(sepayWebhookContract, run);
