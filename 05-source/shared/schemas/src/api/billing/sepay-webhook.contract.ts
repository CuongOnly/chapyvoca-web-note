/**
 * @file 05-source/shared/schemas/src/api/billing/sepay-webhook.contract.ts
 * @purpose Hợp đồng HTTP của `sepay-webhook`: POST /api/billing/sepay-webhook — SePay báo một giao dịch ngân hàng (khoá API Key kiểm ở core/billing/webhook-key trước khi tới đây); trả {success: true} như SePay yêu cầu (cả khi gửi lại)
 * @exports sepayWebhookContract, sepayTransactionSchema, SepayTransaction
 * @reuses api/contract
 * @standards SEC-24 (kiểm mọi trường dùng), ADR-0019 §3 — thân KHÔNG .strict(): SePay có thể thêm trường mới; chỉ các trường dưới đây được dùng
 * @change openspec/changes/add-paywall
 */
import { z } from "zod";
import { defineContract, none } from "../contract";

const MAX_AMOUNT = 100_000_000_000;
const text = (max: number) => z.string().max(max).nullish().transform((v) => v ?? "");

/** Một giao dịch như SePay gửi (số tiền VND nguyên, id SePay duy nhất). */
export const sepayTransactionSchema = z.object({
  id: z.number().int().positive(),
  gateway: text(60),
  transactionDate: text(40),
  accountNumber: text(40),
  code: z.string().max(40).nullish().transform((v) => v ?? null),
  content: text(500),
  transferType: z.enum(["in", "out"]),
  transferAmount: z.number().int().min(0).max(MAX_AMOUNT),
  referenceCode: text(60),
  description: text(500),
});

/** Giao dịch SePay đã kiểm. */
export type SepayTransaction = z.output<typeof sepayTransactionSchema>;

/** POST /api/billing/sepay-webhook. */
export const sepayWebhookContract = defineContract({
  action: "sepay-webhook", method: "POST", path: "/api/billing/sepay-webhook", auth: "public", status: 200, rate: "sync", bodyLimit: 16_384,
  params: none,
  query: none,
  body: sepayTransactionSchema,
  response: z.object({ success: z.literal(true) }).strict(),
});
