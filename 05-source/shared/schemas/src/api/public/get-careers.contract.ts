/**
 * @file 05-source/shared/schemas/src/api/public/get-careers.contract.ts
 * @purpose Hợp đồng `get-careers`: chỉ mục Học theo nghề nghiệp hiện hành (gói tĩnh + bản sửa của quản trị đè lên)
 * @exports getCareersContract
 * @reuses api/contract, zh/career-pack.schema
 * @standards SEC-01, ADR-0006, ADR-0015
 * @change openspec/changes/add-career-content
 */
import { careerIndexSchema } from "../../zh/career-pack.schema";
import { defineContract, none } from "../contract";

/** GET /api/public/careers. */
export const getCareersContract = defineContract({
  action: "get-careers", method: "GET", path: "/api/public/careers", auth: "public", status: 200, revalidate: true,
  params: none, query: none, body: none,
  response: careerIndexSchema,
});
