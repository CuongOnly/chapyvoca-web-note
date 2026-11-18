/**
 * @file 05-source/shared/schemas/src/api/admin/get-admin-careers.contract.ts
 * @purpose Hợp đồng `get-admin-careers`: danh sách nghề cho trang quản trị — mục chỉ mục, nguồn (bản gốc / đã sửa: ai, lúc nào) và số đếm (bài, từ, mẫu câu, câu hội thoại)
 * @exports getAdminCareersContract, adminCareerSummarySchema, careerCountsSchema
 * @reuses api/contract, zh/career-pack.schema
 * @standards SEC-01, ADR-0006, ADR-0015
 * @change openspec/changes/add-career-content
 */
import { z } from "zod";
import { careerEntrySchema } from "../../zh/career-pack.schema";
import { defineContract, none } from "../contract";

const count = z.number().int().min(0);
/** Số đếm nội dung một nghề. */
export const careerCountsSchema = z.object({ lessons: count, vocab: count, phrases: count, dialogue: count }).strict();

/** Một nghề trong danh sách quản trị. */
export const adminCareerSummarySchema = z.object({
  meta: careerEntrySchema, edited: z.boolean(), updatedAt: z.string().max(40).nullable(), updatedBy: z.string().max(120).nullable(), counts: careerCountsSchema,
}).strict();

/** GET /api/admin/careers. */
export const getAdminCareersContract = defineContract({
  action: "get-admin-careers", method: "GET", path: "/api/admin/careers", auth: "admin", status: 200,
  params: none, query: none, body: none,
  response: z.object({ careers: z.array(adminCareerSummarySchema).max(60) }).strict(),
});
