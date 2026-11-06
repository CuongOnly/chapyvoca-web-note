/**
 * @file 05-source/shared/schemas/src/api/reports/get-student-calls.contract.ts
 * @purpose Hợp đồng HTTP của `get-student-calls`: GET /api/reports/student-calls — số lần mỗi học sinh được gọi (để chia lượt công bằng); phản hồi .strict()
 * @exports getStudentCallsContract
 * @reuses api/contract
 * @standards SEC-01 (.strict() response), TS-03, CC-12
 * @change openspec/changes/server-core
 */
import { z } from "zod";
import { defineContract, none } from "../contract";

/** GET /api/reports/student-calls → report.student_calls. */
export const getStudentCallsContract = defineContract({
  action: "get-student-calls", method: "GET", path: "/api/reports/student-calls", auth: "teacher", status: 200,
  params: none,
  query: z.object({ classId: z.uuid() }).strict(),
  body: none,
  response: z.object({ students: z.array(z.object({ studentId: z.uuid(), displayName: z.string(), timesCalled: z.number().int().min(0), lastCalledAt: z.string().nullable() }).strict()) }).strict(),
});
