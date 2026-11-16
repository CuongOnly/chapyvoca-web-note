/**
 * @file 05-source/shared/schemas/src/api/billing/index.ts
 * @purpose Barrel hợp đồng nhóm billing (mua gói, webhook SePay — ADR-0019)
 * @exports every *.contract.ts in this folder
 * @reuses -
 * @standards TS-07 (public surface only), CC-01
 * @change openspec/changes/add-paywall
 */
export { sepayTransactionSchema, sepayWebhookContract, type SepayTransaction } from "./sepay-webhook.contract";
