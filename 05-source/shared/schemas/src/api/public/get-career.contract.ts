/**
 * @file 05-source/shared/schemas/src/api/public/get-career.contract.ts
 * @purpose Hợp đồng `get-career`: gói một nghề hiện hành (bản sửa của quản trị nếu có, không thì gói tĩnh)
 * @exports getCareerContract
 * @reuses api/contract, zh/career-pack.schema
 * @standards SEC-01, SEC-07 (mã nghề là slug), ADR-0006, ADR-0015
 * @change openspec/changes/add-career-content
 */
import { z } from "zod";
import { CAREER_SLUG, careerPackSchema } from "../../zh/career-pack.schema";
import { defineContract, none } from "../contract";

/** GET /api/public/careers/:id. */
export const getCareerContract = defineContract({
  action: "get-career", method: "GET", path: "/api/public/careers/:id", auth: "public", status: 200, revalidate: true,
  params: z.object({ id: z.string().regex(CAREER_SLUG) }).strict(), query: none, body: none,
  response: careerPackSchema,
});
