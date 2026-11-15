/**
 * @file 05-source/shared/schemas/src/api/admin/import-words-apply.contract.ts
 * @purpose Hợp đồng HTTP của `import-words-apply`: POST /api/admin/words/import/apply — áp các dòng đã xem trước trong MỘT giao dịch (server kiểm lại từng dòng bằng zhWordSchema, không tin client)
 * @exports importWordsApplyContract
 * @reuses api/contract, api/admin/export-words.contract (wordRowSchema)
 * @standards SEC-01 (.strict()), SEC-25, TS-03, ADR-0013 §4
 * @change openspec/changes/add-dictionary-excel
 */
import { z } from "zod";
import { defineContract, none } from "../contract";
import { wordRowSchema } from "./export-words.contract";

/** POST /api/admin/words/import/apply. */
export const importWordsApplyContract = defineContract({
  action: "import-words-apply", method: "POST", path: "/api/admin/words/import/apply", auth: "admin", status: 200, rate: "reset", bodyLimit: 2_000_000,
  params: none,
  query: none,
  body: z.object({ rows: z.array(wordRowSchema).max(5000) }).strict(),
  response: z.object({ applied: z.number().int().min(0), rejected: z.number().int().min(0) }).strict(),
});
