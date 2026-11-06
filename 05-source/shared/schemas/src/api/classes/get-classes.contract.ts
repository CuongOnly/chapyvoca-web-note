/**
 * @file 05-source/shared/schemas/src/api/classes/get-classes.contract.ts
 * @purpose Hợp đồng HTTP của `get-classes`: GET /api/classes — các lớp của giáo viên + sĩ số; phản hồi .strict()
 * @exports getClassesContract
 * @reuses api/contract
 * @standards SEC-01 (.strict() response), TS-03, CC-12
 * @change openspec/changes/server-core
 */
import { z } from "zod";
import { defineContract, none } from "../contract";

/** GET /api/classes → report.classes. */
export const getClassesContract = defineContract({
  action: "get-classes", method: "GET", path: "/api/classes", auth: "teacher", status: 200,
  params: none,
  query: none,
  body: none,
  response: z.object({ classes: z.array(z.object({ classId: z.uuid(), name: z.string(), gradeBand: z.string(), studentCount: z.number().int() }).strict()) }).strict(),
});
