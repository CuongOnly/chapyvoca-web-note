/**
 * @file 05-source/backend/server/src/modules/public/submit-rating/service.ts
 * @purpose Chạy `submit-rating`: lưu đánh giá 5 sao (học viên → gắn tài khoản, khách → ẩn danh)
 * @exports run
 * @reuses core/db (callFunction, withLearnerRequest, withPublicRequest)
 * @standards SEC-04
 * @change openspec/changes/add-launch-access
 */
import type { submitRatingContract } from "@classplay/schemas";
import { z } from "zod";
import type { AppDeps } from "../../../core/app/app-deps";
import type { AuthUser } from "../../../core/auth/auth-plugin";
import { callFunction } from "../../../core/db/call-function";
import { withLearnerRequest, withPublicRequest, type Tx } from "../../../core/db/with-request";
import type { RouteInput } from "../../../core/http/route-from-contract";

/** Chạy `submit-rating`. */
export async function run(input: RouteInput<typeof submitRatingContract>, deps: AppDeps, user: AuthUser | null) {
  const { stars, comment, context } = input.body;
  const save = (tx: Tx): Promise<unknown> => callFunction(tx, "select api.submit_rating($1, $2, $3) as v", [stars, comment, context], z.unknown());
  await (user?.role === "learner" ? withLearnerRequest(deps.pool, user.id, save) : withPublicRequest(deps.pool, save));
  return { ok: true as const };
}
