/**
 * @file 05-source/shared/schemas/src/api/admin/export-career.contract.ts
 * @purpose Hợp đồng `export-career`: tải Excel của một nghề (bản hiện hành) để sửa; id null = tệp mẫu cho nghề mới
 * @exports exportCareerContract
 * @reuses api/contract, zh/career-pack.schema, export-messages (XLSX_TYPE)
 * @standards SEC-01, SEC-25, ADR-0006
 * @change openspec/changes/add-career-content
 */
import { z } from "zod";
import { CAREER_SLUG } from "../../zh/career-pack.schema";
import { defineContract, none } from "../contract";
import { XLSX_TYPE } from "./export-messages.contract";

/** POST /api/admin/careers/export. */
export const exportCareerContract = defineContract({
  action: "export-career", method: "POST", path: "/api/admin/careers/export", auth: "admin", status: 200, binary: true, rate: "reset",
  params: none, query: none,
  body: z.object({ id: z.string().regex(CAREER_SLUG).nullable() }).strict(),
  response: z.object({ filename: z.string().regex(/^[a-z0-9-]{1,80}\.xlsx$/), contentType: z.literal(XLSX_TYPE), body: z.instanceof(Uint8Array) }).strict(),
});
