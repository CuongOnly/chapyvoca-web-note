/**
 * @file 05-source/shared/schemas/src/api/admin/import-career-preview.contract.ts
 * @purpose Hợp đồng `import-career-preview`: đọc tệp Excel một nghề → bản đọc được + lỗi từng dòng + so sánh với bản hiện hành (chưa ghi gì)
 * @exports importCareerPreviewContract, careerProblemSchema, CareerProblem, CAREER_FILE_MAX, CAREER_FILE_BASE64_MAX
 * @reuses api/contract, zh/career-pack.schema, get-admin-careers (careerCountsSchema)
 * @standards SEC-01, SEC-25 (tệp là dữ liệu, server kiểm), ADR-0006
 * @change openspec/changes/add-career-content
 */
import { z } from "zod";
import { careerEntrySchema, careerPackSchema } from "../../zh/career-pack.schema";
import { defineContract, none } from "../contract";
import { careerCountsSchema } from "./get-admin-careers.contract";

/** Tệp Excel một nghề tối đa (byte) — nghề lớn nhất ~ 3 000 dòng ≈ 300 KB. */
export const CAREER_FILE_MAX = 3_000_000;
/** Base64 của tệp tối đa. */
export const CAREER_FILE_BASE64_MAX = 4_000_000;

/** Một lỗi đọc tệp: trang + dòng Excel + mã lý do (dịch ở admin) + chi tiết ngắn. */
export const careerProblemSchema = z.object({ sheet: z.string().max(40), row: z.number().int().min(0), reason: z.string().max(60), detail: z.string().max(200) }).strict();
/** Một lỗi đọc tệp. */
export type CareerProblem = z.output<typeof careerProblemSchema>;
const titles = z.array(z.string().max(120)).max(60);

/** POST /api/admin/careers/import/preview. */
export const importCareerPreviewContract = defineContract({
  action: "import-career-preview", method: "POST", path: "/api/admin/careers/import/preview", auth: "admin", status: 200, rate: "reset", bodyLimit: CAREER_FILE_BASE64_MAX + 1000,
  params: none, query: none,
  body: z.object({ file: z.base64().max(CAREER_FILE_BASE64_MAX) }).strict(),
  response: z.object({
    doc: z.object({ meta: careerEntrySchema, pack: careerPackSchema }).strict().nullable(),
    problems: z.array(careerProblemSchema).max(200),
    isNew: z.boolean(), before: careerCountsSchema.nullable(), after: careerCountsSchema.nullable(),
    lessons: z.object({ added: titles, removed: titles, changed: titles }).strict(),
  }).strict(),
});
