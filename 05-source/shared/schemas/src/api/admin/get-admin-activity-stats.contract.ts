/**
 * @file 05-source/shared/schemas/src/api/admin/get-admin-activity-stats.contract.ts
 * @purpose Hợp đồng `get-admin-activity-stats`: số liệu tổng: đang trực tuyến, tổng tài khoản, học viên, đăng ký mới hôm nay / 7 ngày, phiên hôm nay
 * @exports getAdminActivityStatsContract
 * @reuses api/contract
 * @standards SEC-01 (không IP, email che), SEC-04, ADR-0006
 * @change openspec/changes/add-admin-activity
 */
import { z } from "zod";
import { defineContract, none } from "../contract";

/** GET /api/admin/activity. */
export const getAdminActivityStatsContract = defineContract({
  action: "get-admin-activity-stats", method: "GET", path: "/api/admin/activity", auth: "admin", status: 200,
  params: none, query: none, body: none,
  response: z.object({ online: z.number().int().min(0), users: z.number().int().min(0), learners: z.number().int().min(0), newToday: z.number().int().min(0), new7d: z.number().int().min(0), sessionsToday: z.number().int().min(0) }).strict(),
});
