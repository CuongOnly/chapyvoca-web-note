/**
 * @file 05-source/shared/schemas/src/api/classes/create-class.contract.ts
 * @purpose Hợp đồng HTTP của `create-class`: POST /api/classes — giáo viên tạo lớp trong trường mình; phản hồi .strict()
 * @exports createClassContract
 * @reuses api/contract
 * @standards SEC-01 (.strict() response), TS-03, CC-12
 * @change openspec/changes/server-core
 */
import { z } from "zod";
import { defineContract, none } from "../contract";

/** POST /api/classes → api.create_class. */
export const createClassContract = defineContract({
  action: "create-class", method: "POST", path: "/api/classes", auth: "teacher", status: 201,
  params: none,
  query: none,
  body: z.object({ name: z.string().trim().min(1).max(60), gradeBand: z.enum(["preschool", "g1-2", "g3-5", "g6-9", "g10-11"]), clientKey: z.string().regex(/^[A-Za-z0-9_-]{1,64}$/).optional() }).strict(),
  response: z.object({ classId: z.uuid() }).strict(),
});
