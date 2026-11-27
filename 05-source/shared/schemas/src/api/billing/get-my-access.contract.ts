/**
 * @file 05-source/shared/schemas/src/api/billing/get-my-access.contract.ts
 * @purpose Hợp đồng HTTP của `get-my-access`: GET /api/billing/access (học viên) — gói còn hiệu lực không, ngày cuối dùng được (giờ VN, YYYY-MM-DD), số ngày còn lại tính cả hôm nay, lịch sử các khoảng dùng
 * @exports getMyAccessContract, MyAccess
 * @reuses api/contract
 * @standards SEC-01 (.strict()), SEC-04, ADR-0019 §5
 * @change openspec/changes/add-paywall, openspec/changes/add-kept-levels
 */
import { z } from "zod";
import { defineContract, none } from "../contract";

const day = z.string().regex(/^\d{4}-\d{2}-\d{2}$/);
const accessSchema = z.object({
  active: z.boolean(), lastDay: day.nullable(), daysLeft: z.number().int().min(0),
  free: z.boolean().default(false), unlocked: z.boolean().default(false), firstPurchase: z.boolean().default(true), // thiếu (máy chủ bản cũ) → mặc định an toàn; miễn phí do quản trị bật · mở khoá (gói còn hạn hoặc miễn phí) · còn giá lần mua đầu
  keptLevels: z.array(z.enum(["3", "4", "5", "6", "7-9"])).max(5).default([]), // cấp đã giữ vĩnh viễn (add-kept-levels); máy chủ cũ không gửi → []
  periods: z.array(z.object({ plan: z.string().nullable(), source: z.enum(["purchase", "grant"]), startsAt: z.string().max(40), lastDay: day, active: z.boolean() }).strict()).max(200),
}).strict();
/** Quyền dùng của học viên. */
export type MyAccess = z.output<typeof accessSchema>;

/** GET /api/billing/access. */
export const getMyAccessContract = defineContract({
  action: "get-my-access", method: "GET", path: "/api/billing/access", auth: "learner", status: 200,
  params: none, query: none, body: none,
  response: accessSchema,
});
