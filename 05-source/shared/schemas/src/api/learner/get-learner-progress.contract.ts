/**
 * @file 05-source/shared/schemas/src/api/learner/get-learner-progress.contract.ts
 * @purpose Hợp đồng `get-learner-progress`: kéo tiến độ học trên tài khoản về máy theo trang (khoá tiếp theo = loại + mã mục cuối trang trước — không offset)
 * @exports getLearnerProgressContract
 * @reuses api/contract, zh/progress-sync.schema
 * @standards SEC-07, ADR-0006
 * @change openspec/changes/add-progress-sync
 */
import { z } from "zod";
import { LEARN_KINDS } from "../../zh/learner.schema";
import { progressSyncRowSchema } from "../../zh/progress-sync.schema";
import { defineContract, none } from "../contract";

/** GET /api/learner/progress. */
export const getLearnerProgressContract = defineContract({
  action: "get-learner-progress", method: "GET", path: "/api/learner/progress", auth: "learner", status: 200,
  params: none, body: none,
  query: z.object({ afterKind: z.enum(LEARN_KINDS).default("grammar"), afterId: z.coerce.number().int().min(-1).max(999_999_999).default(-1) }).strict(),
  response: z.object({ rows: z.array(progressSyncRowSchema), more: z.boolean() }).strict(),
});
