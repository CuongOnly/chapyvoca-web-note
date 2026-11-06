/**
 * @file 05-source/shared/schemas/src/api/classes/get-class-roster.contract.ts
 * @purpose Hợp đồng HTTP của `get-class-roster`: GET /api/classes/:classId/roster — id học sinh trên máy chủ theo mã + tổ (để ánh xạ khi đồng bộ)
 * @exports getClassRosterContract
 * @reuses api/contract
 * @standards SEC-01 (.strict() response), TS-03, CC-12
 * @change openspec/changes/sync-v1
 */
import { z } from "zod";
import { defineContract, none } from "../contract";

/** GET /api/classes/:classId/roster → report.class_roster. */
export const getClassRosterContract = defineContract({
  action: "get-class-roster", method: "GET", path: "/api/classes/:classId/roster", auth: "teacher", status: 200,
  params: z.object({ classId: z.uuid() }).strict(),
  query: none,
  body: none,
  response: z.object({ students: z.array(z.object({
    studentId: z.uuid(), code: z.string(), teamId: z.uuid().nullable(), teamName: z.string().nullable(),
  }).strict()) }).strict(),
});
