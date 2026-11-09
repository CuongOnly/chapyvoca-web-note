/**
 * @file 05-source/backend/server/src/modules/learner/get-support-threads/service.ts
 * @purpose Các cuộc hỏi đáp của học viên + số cuộc có trả lời chưa đọc
 * @exports run
 * @reuses core/db/with-request, core/assistant/support-rows
 * @standards SEC-04, ADR-0018
 * @change openspec/changes/add-chapy-assistant
 */
import type { getSupportThreadsContract } from "@classplay/schemas";
import type { AppDeps } from "../../../core/app/app-deps";
import { readThreads } from "../../../core/assistant/support-rows";
import type { AuthUser } from "../../../core/auth/auth-plugin";
import { withLearnerRequest } from "../../../core/db/with-request";
import type { RouteInput } from "../../../core/http/route-from-contract";

const MAX = 100;

/** Danh sách cuộc của tôi. */
export async function run(_i: RouteInput<typeof getSupportThreadsContract>, deps: AppDeps, user: AuthUser) {
  const threads = (await withLearnerRequest(deps.pool, user.id, (tx) => readThreads(tx, "user", null))).slice(0, MAX);
  return { threads, unread: threads.filter((t) => t.unread).length };
}
