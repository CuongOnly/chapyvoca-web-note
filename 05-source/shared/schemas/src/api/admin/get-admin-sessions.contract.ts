/**
 * @file 05-source/shared/schemas/src/api/admin/get-admin-sessions.contract.ts
 * @purpose Hợp đồng `get-admin-sessions`: lịch sử phiên đăng nhập/đăng xuất mới nhất: người, vai trò, cách đăng nhập, bắt đầu, kết thúc, thời lượng, trạng thái
 * @exports getAdminSessionsContract
 * @reuses api/contract
 * @standards SEC-01 (không IP, email che), SEC-04, ADR-0006
 * @change openspec/changes/add-admin-activity
 */
import { z } from "zod";
import { defineContract, none } from "../contract";

/** GET /api/admin/sessions. */
export const getAdminSessionsContract = defineContract({
  action: "get-admin-sessions", method: "GET", path: "/api/admin/sessions", auth: "admin", status: 200,
  params: none, query: none, body: none,
  response: z.object({ sessions: z.array(z.object({ id: z.number().int(), name: z.string().max(120), role: z.enum(["learner", "teacher", "school_admin", "platform_admin"]), method: z.enum(["google", "password", "other"]), startedAt: z.string().max(40), endedAt: z.string().max(40).nullable(), lastSeenAt: z.string().max(40), seconds: z.number().int().min(0), state: z.enum(["online", "idle", "signout"]) }).strict()).max(300) }).strict(),
});
