/**
 * @file 05-source/shared/schemas/src/api/admin/set-free-access.contract.ts
 * @purpose Hợp đồng bật/tắt "Dùng miễn phí" cho một học viên (quản trị): mã người dùng, bật/tắt, lý do (bắt buộc khi bật)
 * @exports setFreeAccessContract
 * @reuses api/contract
 * @standards SEC-04, ADR-0019 §7
 * @change openspec/changes/add-paywall
 */
import { z } from "zod";
import { defineContract, none } from "../contract";

/** POST /api/admin/free-access. */
export const setFreeAccessContract = defineContract({
  action: "set-free-access", method: "POST", path: "/api/admin/free-access", auth: "admin", status: 200,
  params: none, query: none,
  body: z.object({ user: z.string().min(1).max(64), on: z.boolean(), reason: z.string().max(200) }).strict(),
  response: z.object({ free: z.boolean() }).strict(),
});
