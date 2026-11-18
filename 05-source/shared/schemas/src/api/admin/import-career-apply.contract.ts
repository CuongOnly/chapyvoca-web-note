/**
 * @file 05-source/shared/schemas/src/api/admin/import-career-apply.contract.ts
 * @purpose Hợp đồng `import-career-apply`: lưu tệp Excel một nghề (server đọc + kiểm LẠI tệp, không tin bản xem trước của trình duyệt); tệp còn lỗi → 400
 * @exports importCareerApplyContract
 * @reuses api/contract, zh/career-pack.schema, import-career-preview (CAREER_FILE_BASE64_MAX)
 * @standards SEC-01, SEC-25, ADR-0006
 * @change openspec/changes/add-career-content
 */
import { z } from "zod";
import { CAREER_SLUG } from "../../zh/career-pack.schema";
import { defineContract, none } from "../contract";
import { CAREER_FILE_BASE64_MAX } from "./import-career-preview.contract";

/** POST /api/admin/careers/import/apply. */
export const importCareerApplyContract = defineContract({
  action: "import-career-apply", method: "POST", path: "/api/admin/careers/import/apply", auth: "admin", status: 200, rate: "reset", bodyLimit: CAREER_FILE_BASE64_MAX + 1000,
  params: none, query: none,
  body: z.object({ file: z.base64().max(CAREER_FILE_BASE64_MAX) }).strict(),
  response: z.object({ id: z.string().regex(CAREER_SLUG), lessons: z.number().int().min(0), phrases: z.number().int().min(0) }).strict(),
});
