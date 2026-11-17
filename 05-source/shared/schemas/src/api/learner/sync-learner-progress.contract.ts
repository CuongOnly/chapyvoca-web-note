/**
 * @file 05-source/shared/schemas/src/api/learner/sync-learner-progress.contract.ts
 * @purpose Hợp đồng `sync-learner-progress`: học viên gửi lô tiến độ học (≤ 500 mục) lên tài khoản; CSDL gộp nhiều máy (số lần đúng lấy lớn nhất, trạng thái theo lần mới nhất); trả số dòng đã ghi
 * @exports syncLearnerProgressContract
 * @reuses api/contract, zh/progress-sync.schema
 * @standards SEC-07, ADR-0006
 * @change openspec/changes/add-progress-sync
 */
import { z } from "zod";
import { PROGRESS_SYNC_BATCH, progressSyncRowSchema } from "../../zh/progress-sync.schema";
import { defineContract, none } from "../contract";

/** POST /api/learner/progress. */
export const syncLearnerProgressContract = defineContract({
  action: "sync-learner-progress", method: "POST", path: "/api/learner/progress", auth: "learner", status: 200,
  params: none, query: none, body: z.object({ rows: z.array(progressSyncRowSchema).max(PROGRESS_SYNC_BATCH) }).strict(),
  response: z.object({ saved: z.number().int().min(0) }).strict(),
});
