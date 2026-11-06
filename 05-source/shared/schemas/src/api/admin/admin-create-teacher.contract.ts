/**
 * @file 05-source/shared/schemas/src/api/admin/admin-create-teacher.contract.ts
 * @purpose Hợp đồng HTTP của `admin-create-teacher`: POST /api/admin/teachers — tạo tài khoản giáo viên / quản trị trường, trả mã ghi danh TOTP (hiện một lần)
 * @exports adminCreateTeacherContract
 * @reuses api/contract
 * @standards SEC-01 (.strict() response; mật khẩu không bao giờ trả về), SEC-24, TS-03, ADR-0013
 * @change openspec/changes/add-admin-console
 */
import { z } from "zod";
import { defineContract, none } from "../contract";

/** POST /api/admin/teachers. */
export const adminCreateTeacherContract = defineContract({
  action: "admin-create-teacher", method: "POST", path: "/api/admin/teachers", auth: "admin", status: 201, rate: "reset",
  params: none,
  query: none,
  body: z.object({
    name: z.string().trim().min(1).max(120), email: z.email().max(254), password: z.string().min(12).max(128),
    schoolId: z.uuid(), role: z.enum(["teacher", "school_admin"]).default("teacher"),
  }).strict(),
  response: z.object({ userId: z.string().min(1).max(64), enrollmentCode: z.string().regex(/^[A-Z0-9]{4}-[A-Z0-9]{4}-[A-Z0-9]{4}$/) }).strict(),
});
