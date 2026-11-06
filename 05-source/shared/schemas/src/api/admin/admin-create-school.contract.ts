/**
 * @file 05-source/shared/schemas/src/api/admin/admin-create-school.contract.ts
 * @purpose Hợp đồng HTTP của `admin-create-school`: POST /api/admin/schools — tạo trường; phản hồi .strict()
 * @exports adminCreateSchoolContract
 * @reuses api/contract
 * @standards SEC-01 (.strict() response), TS-03, CC-12, ADR-0013
 * @change openspec/changes/add-admin-console
 */
import { z } from "zod";
import { defineContract, none } from "../contract";

/** POST /api/admin/schools. */
export const adminCreateSchoolContract = defineContract({
  action: "admin-create-school", method: "POST", path: "/api/admin/schools", auth: "admin", status: 201,
  params: none,
  query: none,
  body: z.object({ name: z.string().trim().min(1).max(200) }).strict(),
  response: z.object({ schoolId: z.uuid() }).strict(),
});
