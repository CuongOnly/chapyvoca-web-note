/**
 * @file 05-source/shared/schemas/src/api/learner/get-learner-profile.contract.ts
 * @purpose Hợp đồng `get-learner-profile`: hồ sơ của học viên đang đăng nhập (null = chưa đăng ký phụ) + tên Google để điền sẵn — không trả email
 * @exports getLearnerProfileContract
 * @reuses api/contract, zh/learner-profile.schema
 * @standards SEC-01 (không S1 về trình duyệt), ADR-0006, ADR-0017
 * @change openspec/changes/add-google-sign-in
 */
import { z } from "zod";
import { learnerProfileSchema } from "../../zh/learner-profile.schema";
import { defineContract, none } from "../contract";

/** GET /api/learner/profile. */
export const getLearnerProfileContract = defineContract({
  action: "get-learner-profile", method: "GET", path: "/api/learner/profile", auth: "learner", status: 200,
  params: none, query: none, body: none,
  response: z.object({ googleName: z.string().max(120), profile: learnerProfileSchema.nullable() }).strict(),
});
