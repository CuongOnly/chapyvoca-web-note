/**
 * @file 05-source/shared/schemas/src/api/billing/get-billing-plans.contract.ts
 * @purpose Hợp đồng HTTP của `get-billing-plans`: GET /api/billing/plans (công khai) — các gói đang bán: mã, số tháng, giá, giá gốc, giá mỗi tháng (VND nguyên)
 * @exports getBillingPlansContract, billingPlanSchema, BillingPlan
 * @reuses api/contract
 * @standards SEC-01 (.strict()), ADR-0019 §1
 * @change openspec/changes/add-paywall
 */
import { z } from "zod";
import { defineContract, none } from "../contract";

const vnd = z.number().int().min(0).max(100_000_000);

/** Một gói. */
export const billingPlanSchema = z.object({
  code: z.string().regex(/^[a-z0-9]{2,8}$/), months: z.number().int().min(1).max(120), priceVnd: vnd, listPriceVnd: vnd, perMonthVnd: vnd,
  firstPriceVnd: vnd.nullable().default(null), // giá lần mua đầu (null = không ưu đãi); server tự áp khi tạo đơn; thiếu (máy chủ bản cũ) → null
}).strict();
/** Gói đã kiểm. */
export type BillingPlan = z.output<typeof billingPlanSchema>;

/** GET /api/billing/plans. */
export const getBillingPlansContract = defineContract({
  action: "get-billing-plans", method: "GET", path: "/api/billing/plans", auth: "public", status: 200,
  params: none, query: none, body: none,
  response: z.object({ plans: z.array(billingPlanSchema).max(20) }).strict(),
});
