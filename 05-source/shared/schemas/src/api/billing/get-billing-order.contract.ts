/**
 * @file 05-source/shared/schemas/src/api/billing/get-billing-order.contract.ts
 * @purpose Hợp đồng HTTP của `get-billing-order`: GET /api/billing/orders/:code (học viên, chỉ đơn của mình) — trạng thái chờ/đã trả để trang Mua gói tự chuyển "Đã mở"
 * @exports getBillingOrderContract
 * @reuses api/contract
 * @standards SEC-01 (.strict()), SEC-04 (CSDL lọc chính chủ), ADR-0019
 * @change openspec/changes/add-paywall
 */
import { z } from "zod";
import { defineContract, none } from "../contract";

/** GET /api/billing/orders/:code. */
export const getBillingOrderContract = defineContract({
  action: "get-billing-order", method: "GET", path: "/api/billing/orders/:code", auth: "learner", status: 200,
  params: z.object({ code: z.string().regex(/^CV[0-9A-HJKMNP-TV-Z]{8}$/) }).strict(), query: none, body: none,
  response: z.object({ code: z.string(), status: z.enum(["pending", "paid"]), amountVnd: z.number().int(), paidAt: z.string().max(40).nullable() }).strict(),
});
