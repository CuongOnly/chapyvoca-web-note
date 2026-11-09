/**
 * @file 05-source/shared/schemas/src/api/learner/save-learner-profile.contract.ts
 * @purpose Hợp đồng `save-learner-profile`: học viên tạo/sửa hồ sơ của chính mình (đăng ký phụ + trang cá nhân)
 * @exports saveLearnerProfileContract
 * @reuses api/contract, zh/learner-profile.schema
 * @standards SEC-07, ADR-0006, ADR-0017
 * @change openspec/changes/add-google-sign-in
 */
import { z } from "zod";
import { learnerProfileSchema } from "../../zh/learner-profile.schema";
import { defineContract, none } from "../contract";

/** POST /api/learner/profile. */
export const saveLearnerProfileContract = defineContract({
  action: "save-learner-profile", method: "POST", path: "/api/learner/profile", auth: "learner", status: 200,
  params: none, query: none, body: learnerProfileSchema,
  response: z.object({ ok: z.literal(true) }).strict(),
});
