/**
 * @file 05-source/shared/schemas/src/api/admin/export-words.contract.ts
 * @purpose Hợp đồng HTTP của `export-words`: POST /api/admin/words/export — nhận các dòng từ điển (từ đã thêm hoặc danh sách còn thiếu đang lọc, ≤ 5000; nghĩa có thể trống) → tệp .xlsx để quản trị điền rồi nhập lại
 * @exports exportWordsContract, wordRowSchema, WordRow
 * @reuses api/contract, api/admin/export-messages.contract (XLSX_TYPE)
 * @standards SEC-01 (.strict()), SEC-25, TS-03, ADR-0013 §4
 * @change openspec/changes/add-dictionary-excel
 */
import { z } from "zod";
import { defineContract, none } from "../contract";
import { XLSX_TYPE } from "./export-messages.contract";

/** Một dòng xuất (chưa đủ cũng được — người điền bổ sung trong Excel). */
export const wordRowSchema = z.object({
  zh: z.string().min(1).max(12), pinyin: z.string().max(120), meaning: z.string().max(600), wordType: z.string().max(60), hanViet: z.string().max(120),
}).strict();
/** Kiểu một dòng xuất. */
export type WordRow = z.output<typeof wordRowSchema>;

/** Dòng gửi đi XUẤT: zh phải là chữ Hán (không ô bắt đầu như công thức). Nhập/áp giữ zh lỏng để từ chối TỪNG dòng, không cả yêu cầu. */
const exportRowSchema = wordRowSchema.extend({ zh: z.string().regex(/^[\u3400-\u4dbf\u4e00-\u9fff\uf900-\ufaff]{1,12}$/) });

/** POST /api/admin/words/export. */
export const exportWordsContract = defineContract({
  action: "export-words", method: "POST", path: "/api/admin/words/export", auth: "admin", status: 200, binary: true, rate: "reset", bodyLimit: 2_000_000,
  params: none,
  query: none,
  body: z.object({ scope: z.enum(["saved", "gaps"]), rows: z.array(exportRowSchema).min(1).max(5000) }).strict(),
  response: z.object({ filename: z.string().regex(/^[a-z0-9-]{1,60}\.xlsx$/), contentType: z.literal(XLSX_TYPE), body: z.instanceof(Uint8Array) }).strict(),
});
