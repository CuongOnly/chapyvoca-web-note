/**
 * @file 05-source/backend/server/src/modules/admin/get-support-ratings/service.ts
 * @purpose Số liệu đánh giá hỗ trợ cho quản trị
 * @exports run
 * @reuses core/db/with-request, ./db
 * @standards SEC-04, ADR-0018
 * @change openspec/changes/add-support-rating
 */
import type { getSupportRatingsContract } from "@classplay/schemas";
import type { AppDeps } from "../../../core/app/app-deps";
import type { AuthUser } from "../../../core/auth/auth-plugin";
import { withAdminRequest } from "../../../core/db/with-request";
import type { RouteInput } from "../../../core/http/route-from-contract";
import { query } from "./db";

const ZERO = { rated_7d: 0, helpful_7d: 0, rated_all: 0, helpful_all: 0, answers_7d: 0, needs_review: 0 } as const;

/** Số liệu. */
export async function run(_i: RouteInput<typeof getSupportRatingsContract>, deps: AppDeps, user: AuthUser) {
  const r = (await withAdminRequest(deps.pool, user.id, (tx) => query(tx))) ?? ZERO;
  return { rated7d: r.rated_7d, helpful7d: r.helpful_7d, ratedAll: r.rated_all, helpfulAll: r.helpful_all, answers7d: r.answers_7d, needsReview: r.needs_review };
}
