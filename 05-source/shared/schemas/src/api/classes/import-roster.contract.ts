/**
 * @file 05-source/shared/schemas/src/api/classes/import-roster.contract.ts
 * @purpose Hợp đồng HTTP của `import-roster`: POST /api/classes/:classId/roster — nhập/cập nhật danh sách lớp (≤ 80 dòng, tên giả trong test); phản hồi .strict()
 * @exports importRosterContract
 * @reuses api/contract
 * @standards SEC-01 (.strict() response), TS-03, CC-12
 * @change openspec/changes/server-core
 */
import { z } from "zod";
import { defineContract, none } from "../contract";

/** POST /api/classes/:classId/roster → api.import_roster. */
export const importRosterContract = defineContract({
  action: "import-roster", method: "POST", path: "/api/classes/:classId/roster", auth: "teacher", status: 200,
  params: z.object({ classId: z.uuid() }).strict(),
  query: none,
  body: z.object({ rows: z.array(z.object({
    code: z.string().trim().min(1).max(40), fullName: z.string().trim().min(1).max(120), displayName: z.string().trim().min(1).max(40).optional(),
    birthYear: z.number().int().min(2005).max(2030).optional(), team: z.string().trim().min(1).max(40).optional(),
  }).strict()).max(80) }).strict(),
  response: z.object({ written: z.number().int().min(0) }).strict(),
});
