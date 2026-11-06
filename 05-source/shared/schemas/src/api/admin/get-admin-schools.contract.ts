/**
 * @file 05-source/shared/schemas/src/api/admin/get-admin-schools.contract.ts
 * @purpose Hợp đồng HTTP của `get-admin-schools`: GET /api/admin/schools — danh sách trường; phản hồi .strict()
 * @exports getAdminSchoolsContract
 * @reuses api/contract
 * @standards SEC-01 (.strict() response), TS-03, CC-12, ADR-0013
 * @change openspec/changes/add-admin-console
 */
import { z } from "zod";
import { defineContract, none } from "../contract";

/** GET /api/admin/schools. */
export const getAdminSchoolsContract = defineContract({
  action: "get-admin-schools", method: "GET", path: "/api/admin/schools", auth: "admin", status: 200,
  params: none,
  query: none,
  body: none,
  response: z.object({ schools: z.array(z.object({ schoolId: z.uuid(), name: z.string() }).strict()) }).strict(),
});
