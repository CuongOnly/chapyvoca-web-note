/**
 * @file 05-source/shared/schemas/src/api/admin/get-support-inbox.contract.ts
 * @purpose Hợp đồng `get-support-inbox`: hộp thư hỗ trợ của quản trị (lọc theo trạng thái) + số cuộc chưa đọc
 * @exports getSupportInboxContract
 * @reuses api/contract, zh/support.schema
 * @standards SEC-01, SEC-07, ADR-0006, ADR-0018
 * @change openspec/changes/add-chapy-assistant
 */
import { z } from "zod";
import { SUPPORT_STATUSES, supportThreadSchema } from "../../zh/support.schema";
import { defineContract, none } from "../contract";

/** GET /api/admin/support. */
export const getSupportInboxContract = defineContract({
  action: "get-support-inbox", method: "GET", path: "/api/admin/support", auth: "admin", status: 200,
  params: none, query: z.object({ status: z.enum(["all", "needs_review", ...SUPPORT_STATUSES]).default("all") }).strict(), body: none,
  response: z.object({ threads: z.array(supportThreadSchema).max(300), unread: z.number().int().min(0) }).strict(),
});
