/**
 * @file 05-source/backend/server/src/modules/learner/send-support-message/service.ts
 * @purpose Chạy `send-support-message`: ghi tin của học viên + chuyển cuộc sang "cần người" trong MỘT giao dịch (không gọi AI, không tốn lượt hỏi Chapy)
 * @exports run
 * @reuses learner/ask-chapy/db (addUserMessage), learner/request-human/db, core/db/with-request
 * @standards SEC-04, ADR-0018
 * @change openspec/changes/add-launch-access
 */
import type { sendSupportMessageContract } from "@classplay/schemas";
import type { AppDeps } from "../../../core/app/app-deps";
import type { AuthUser } from "../../../core/auth/auth-plugin";
import { withLearnerRequest } from "../../../core/db/with-request";
import type { RouteInput } from "../../../core/http/route-from-contract";
import { addUserMessage } from "../ask-chapy/db";
import { query as requestHuman } from "../request-human/db";

/** Chạy `send-support-message`. */
export async function run(input: RouteInput<typeof sendSupportMessageContract>, deps: AppDeps, user: AuthUser) {
  const threadId = await withLearnerRequest(deps.pool, user.id, async (tx) => {
    const id = await addUserMessage(tx, input.body.threadId, input.body.message);
    await requestHuman(tx, id);
    return id;
  });
  return { threadId };
}
