/**
 * @file 05-source/shared/schemas/src/api/admin/get-admin-career.contract.ts
 * @purpose Hợp đồng `get-admin-career`: một nghề trọn vẹn (mục + gói) cho trang quản trị xem chi tiết
 * @exports getAdminCareerContract
 * @reuses api/contract, zh/career-pack.schema
 * @standards SEC-01, SEC-07, ADR-0006, ADR-0015
 * @change openspec/changes/add-career-content
 */
import { z } from "zod";
import { CAREER_SLUG, careerEntrySchema, careerPackSchema } from "../../zh/career-pack.schema";
import { defineContract, none } from "../contract";

/** GET /api/admin/careers/:id. */
export const getAdminCareerContract = defineContract({
  action: "get-admin-career", method: "GET", path: "/api/admin/careers/:id", auth: "admin", status: 200,
  params: z.object({ id: z.string().regex(CAREER_SLUG) }).strict(), query: none, body: none,
  response: z.object({ meta: careerEntrySchema, pack: careerPackSchema, edited: z.boolean() }).strict(),
});
