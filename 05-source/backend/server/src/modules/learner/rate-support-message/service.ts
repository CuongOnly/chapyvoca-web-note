/**
 * @file 05-source/backend/server/src/modules/learner/rate-support-message/service.ts
 * @purpose Học viên đánh giá một câu trả lời trong cuộc của mình (CSDL tự kiểm quyền sở hữu + chỉ câu trả lời)
 * @exports run
 * @reuses core/db/with-request, ./db
 * @standards SEC-04, ADR-0018
 * @change openspec/changes/add-support-rating
 */
import type { rateSupportMessageContract } from "@classplay/schemas";
import type { AppDeps } from "../../../core/app/app-deps";
import type { AuthUser } from "../../../core/auth/auth-plugin";
import { withLearnerRequest } from "../../../core/db/with-request";
import type { RouteInput } from "../../../core/http/route-from-contract";
import { query } from "./db";

/** Đánh giá. */
export async function run(input: RouteInput<typeof rateSupportMessageContract>, deps: AppDeps, user: AuthUser) {
  await withLearnerRequest(deps.pool, user.id, (tx) => query(tx, input.params.id, input.body.rating));
  return { ok: true as const };
}
