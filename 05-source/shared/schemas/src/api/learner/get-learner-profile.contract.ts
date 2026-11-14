/**
 * @file 05-source/shared/schemas/src/api/learner/get-learner-profile.contract.ts
 * @purpose Hợp đồng `get-learner-profile`: hồ sơ của học viên đang đăng nhập (null = chưa đăng ký phụ), tên Google điền sẵn, ảnh đại diện Google và cờ đã liên kết Google — không trả email
 * @exports getLearnerProfileContract
 * @reuses api/contract, zh/learner-profile.schema
 * @standards SEC-01 (không S1 về trình duyệt), TS-03, ADR-0006, ADR-0017
 * @change openspec/changes/modernize-google-account-ui
 */
import { z } from "zod";
import { learnerProfileSchema } from "../../zh/learner-profile.schema";
import { defineContract, none } from "../contract";

/** GET /api/learner/profile. */
export const getLearnerProfileContract = defineContract({
  action: "get-learner-profile", method: "GET", path: "/api/learner/profile", auth: "learner", status: 200,
  params: none, query: none, body: none,
  response: z.object({ googleName: z.string().max(120), googleImage: z.url().max(500).nullable().optional(), googleLinked: z.boolean().optional(), profile: learnerProfileSchema.nullable() }).strict(),
});
