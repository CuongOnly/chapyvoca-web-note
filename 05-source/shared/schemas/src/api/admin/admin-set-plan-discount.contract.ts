/**
 * @file 05-source/shared/schemas/src/api/admin/admin-set-plan-discount.contract.ts
 * @purpose Hợp đồng `admin-set-plan-discount`: quản trị đặt % giảm nguyên 0–99 cho MỘT gói; máy chủ tính giá từ giá niêm yết và trả giá mới (trình duyệt không gửi giá)
 * @exports adminSetPlanDiscountContract
 * @reuses api/contract
 * @standards SEC-01 (.strict()), SEC-04 (máy chủ tính giá), ADR-0019
 * @change openspec/changes/admin-configure-plan-discounts
 */
import { z } from "zod";
import { defineContract, none } from "../contract";

const MAX_PERCENT = 99;

/** POST /api/admin/billing-plans/discount. */
export const adminSetPlanDiscountContract = defineContract({
  action: "admin-set-plan-discount", method: "POST", path: "/api/admin/billing-plans/discount", auth: "admin", status: 200,
  params: none, query: none,
  body: z.object({ code: z.string().regex(/^[a-z0-9]{2,8}$/u), discountPercent: z.number().int().min(0).max(MAX_PERCENT) }).strict(),
  response: z.object({ code: z.string(), priceVnd: z.number().int().positive() }).strict(),
});
