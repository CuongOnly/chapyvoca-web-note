/**
 * @file 05-source/shared/schemas/src/api/billing/index.ts
 * @purpose Barrel hợp đồng nhóm billing (mua gói, webhook SePay — ADR-0019)
 * @exports every *.contract.ts in this folder
 * @reuses -
 * @standards TS-07 (public surface only), CC-01
 * @change openspec/changes/add-paywall
 */
export { sepayTransactionSchema, sepayWebhookContract, type SepayTransaction } from "./sepay-webhook.contract";
export { billingPlanSchema, getBillingPlansContract, type BillingPlan } from "./get-billing-plans.contract";
export { createBillingOrderContract, type BillingOrder } from "./create-billing-order.contract";
export { getBillingOrderContract } from "./get-billing-order.contract";
export { getMyAccessContract, type MyAccess } from "./get-my-access.contract";
export { createGiftContract, getGiftContract, GIFT_CODE, type Gift } from "./gift.contract";
