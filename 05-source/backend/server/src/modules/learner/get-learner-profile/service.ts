/**
 * @file 05-source/backend/server/src/modules/learner/get-learner-profile/service.ts
 * @purpose Hồ sơ của học viên đang đăng nhập (null nếu chưa đăng ký phụ) + tên Google để điền sẵn; không bao giờ trả email
 * @exports run
 * @reuses core/db/with-request (withLearnerRequest), ./db
 * @standards SEC-01 (không S1 về trình duyệt), ADR-0017
 * @change openspec/changes/add-google-sign-in
 */
import type { getLearnerProfileContract } from "@classplay/schemas";
import type { AppDeps } from "../../../core/app/app-deps";
import type { AuthUser } from "../../../core/auth/auth-plugin";
import { withLearnerRequest } from "../../../core/db/with-request";
import type { RouteInput } from "../../../core/http/route-from-contract";
import { query } from "./db";

const MAX_NAME = 120;

/** Đọc hồ sơ. */
export async function run(_input: RouteInput<typeof getLearnerProfileContract>, deps: AppDeps, user: AuthUser) {
  const row = await withLearnerRequest(deps.pool, user.id, (tx) => query(tx));
  const profile = row ? { displayName: row.display_name, hskLevel: row.hsk_level, persona: row.persona, goal: row.goal, dailyMinutes: row.daily_minutes, hideName: row.hide_name } : null;
  return { googleName: (user.name ?? "").slice(0, MAX_NAME), profile };
}
