/**
 * @file 05-source/shared/schemas/src/api/admin/admin-reset-career.contract.ts
 * @purpose Hợp đồng `admin-reset-career`: bỏ bản sửa của một nghề → quay về gói gốc
 * @exports adminResetCareerContract
 * @reuses api/contract, zh/career-pack.schema
 * @standards SEC-01, SEC-07, ADR-0006
 * @change openspec/changes/add-career-content
 */
import { z } from "zod";
import { CAREER_SLUG } from "../../zh/career-pack.schema";
import { defineContract, none } from "../contract";

/** POST /api/admin/careers/reset. */
export const adminResetCareerContract = defineContract({
  action: "admin-reset-career", method: "POST", path: "/api/admin/careers/reset", auth: "admin", status: 200,
  params: none, query: none, body: z.object({ id: z.string().regex(CAREER_SLUG) }).strict(),
  response: z.object({ ok: z.literal(true) }).strict(),
});
