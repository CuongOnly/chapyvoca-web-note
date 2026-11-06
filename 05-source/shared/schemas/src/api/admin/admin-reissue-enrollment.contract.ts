/**
 * @file 05-source/shared/schemas/src/api/admin/admin-reissue-enrollment.contract.ts
 * @purpose Hợp đồng HTTP của `admin-reissue-enrollment`: POST /api/admin/teachers/:userId/enrollment-code — cấp lại mã ghi danh TOTP (mất điện thoại), mã cũ hết hiệu lực
 * @exports adminReissueEnrollmentContract
 * @reuses api/contract
 * @standards SEC-01, SEC-12, TS-03, ADR-0013
 * @change openspec/changes/add-admin-console
 */
import { z } from "zod";
import { defineContract, none } from "../contract";

/** POST /api/admin/teachers/:userId/enrollment-code. */
export const adminReissueEnrollmentContract = defineContract({
  action: "admin-reissue-enrollment", method: "POST", path: "/api/admin/teachers/:userId/enrollment-code", auth: "admin", status: 200, rate: "reset",
  params: z.object({ userId: z.string().regex(/^[A-Za-z0-9_-]{1,64}$/) }).strict(),
  query: none,
  body: none,
  response: z.object({ enrollmentCode: z.string().regex(/^[A-Z0-9]{4}-[A-Z0-9]{4}-[A-Z0-9]{4}$/) }).strict(),
});
