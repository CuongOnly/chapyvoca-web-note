/**
 * @file 05-source/shared/schemas/src/api/admin/get-admin-users.contract.ts
 * @purpose Hợp đồng `get-admin-users`: người đã đăng ký (mới nhất trước): tên hiển thị, email ĐÃ CHE, vai trò, trình độ, đối tượng, Google, ngày đăng ký, hoạt động gần nhất, số phiên, trực tuyến
 * @exports getAdminUsersContract
 * @reuses api/contract
 * @standards SEC-01 (không IP, email che), SEC-04, ADR-0006
 * @change openspec/changes/add-admin-activity
 */
import { z } from "zod";
import { defineContract, none } from "../contract";

/** GET /api/admin/users. */
export const getAdminUsersContract = defineContract({
  action: "get-admin-users", method: "GET", path: "/api/admin/users", auth: "admin", status: 200,
  params: none, query: none, body: none,
  response: z.object({ users: z.array(z.object({ key: z.string().max(64), name: z.string().max(120), maskedEmail: z.string().max(260), role: z.enum(["learner", "teacher", "school_admin", "platform_admin"]), hskLevel: z.string().max(4).nullable(), persona: z.string().max(10).nullable(), createdAt: z.string().max(40), google: z.boolean(), lastSeenAt: z.string().max(40).nullable(), sessions: z.number().int().min(0), online: z.boolean(), free: z.boolean(), accessLastDay: z.string().regex(/^\d{4}-\d{2}-\d{2}$/).nullable() }).strict()).max(2000) }).strict(),
});
