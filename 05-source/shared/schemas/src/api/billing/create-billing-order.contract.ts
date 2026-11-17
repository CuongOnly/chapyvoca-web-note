/**
 * @file 05-source/shared/schemas/src/api/billing/create-billing-order.contract.ts
 * @purpose Hợp đồng HTTP của `create-billing-order`: POST /api/billing/orders (học viên) — chọn gói → mã đơn CV…, số tiền, hạn chờ, thông tin chuyển khoản (số tài khoản, ngân hàng, chủ tài khoản) + ảnh VietQR dựng ở server
 * @exports createBillingOrderContract, BillingOrder
 * @reuses api/contract
 * @standards SEC-01 (.strict()), ADR-0019 §1–2, §8
 * @change openspec/changes/add-paywall
 */
import { z } from "zod";
import { defineContract, none } from "../contract";

const orderSchema = z.object({
  code: z.string().regex(/^CV[0-9A-HJKMNP-TV-Z]{8}$/), plan: z.string().regex(/^[a-z0-9]{2,8}$/), months: z.number().int().min(1).max(120),
  amountVnd: z.number().int().min(1000).max(100_000_000), payBy: z.string().max(40),
  bank: z.object({ account: z.string().max(40), bankCode: z.string().max(30), accountName: z.string().max(80) }).strict(),
  qrUrl: z.url().max(600),
}).strict();
/** Đơn vừa tạo (hoặc đơn chờ dùng lại). */
export type BillingOrder = z.output<typeof orderSchema>;

/** POST /api/billing/orders. */
export const createBillingOrderContract = defineContract({
  action: "create-billing-order", method: "POST", path: "/api/billing/orders", auth: "learner", status: 200, rate: "reset",
  params: none, query: none,
  body: z.object({ plan: z.string().regex(/^[a-z0-9]{2,8}$/) }).strict(),
  response: orderSchema,
});
