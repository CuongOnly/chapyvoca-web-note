/**
 * @file 05-source/shared/schemas/src/api/learner/keep-level.contract.ts
 * @purpose Hợp đồng `keep-level`: học viên báo đã học xong 100% một cấp HSK 3+ → máy chủ tự kiểm (gói còn hạn + tiến độ trên tài khoản đủ 100%) rồi giữ cấp đó vĩnh viễn; trình duyệt chỉ gửi cấp, không gửi số liệu
 * @exports keepLevelContract, KEEPABLE_LEVELS
 * @reuses api/contract
 * @standards SEC-04 (máy chủ kiểm), SEC-07 (.strict()), ADR-0019
 * @change openspec/changes/add-kept-levels
 */
import { z } from "zod";
import { defineContract, none } from "../contract";

/** Cấp có thể giữ (cấp trả phí; HSK 1–2 luôn miễn phí). */
export const KEEPABLE_LEVELS = ["3", "4", "5", "6", "7-9"] as const;

/** POST /api/learner/kept-levels. */
export const keepLevelContract = defineContract({
  action: "keep-level", method: "POST", path: "/api/learner/kept-levels", auth: "learner", status: 200,
  params: none, query: none, body: z.object({ level: z.enum(KEEPABLE_LEVELS) }).strict(),
  response: z.object({ kept: z.boolean() }).strict(),
});
