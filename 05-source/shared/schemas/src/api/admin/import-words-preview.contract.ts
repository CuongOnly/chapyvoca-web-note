/**
 * @file 05-source/shared/schemas/src/api/admin/import-words-preview.contract.ts
 * @purpose Hợp đồng HTTP của `import-words-preview`: POST /api/admin/words/import/preview — tệp .xlsx (base64, ≤ 2 MB) → từng dòng: mới / đổi / giữ nguyên / từ chối + lý do; không ghi gì
 * @exports importWordsPreviewContract
 * @reuses api/contract
 * @standards SEC-01 (.strict()), SEC-25, TS-03, ADR-0013 §4
 * @change openspec/changes/add-dictionary-excel
 */
import { z } from "zod";
import { defineContract, none } from "../contract";

/** POST /api/admin/words/import/preview. */
export const importWordsPreviewContract = defineContract({
  action: "import-words-preview", method: "POST", path: "/api/admin/words/import/preview", auth: "admin", status: 200, rate: "reset", bodyLimit: 2_800_000, // tệp ≤ 2 MB → base64 ≤ 2,67 MB
  params: none,
  query: none,
  body: z.object({ file: z.base64().max(2_670_000) }).strict(),
  response: z.object({ rows: z.array(z.object({
    row: z.number().int(), zh: z.string(), pinyin: z.string(), meaning: z.string(), wordType: z.string(), hanViet: z.string(),
    status: z.enum(["new", "changed", "unchanged", "rejected"]), reason: z.string().nullable(),
  }).strict()) }).strict(),
});
