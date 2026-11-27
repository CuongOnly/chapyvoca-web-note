/**
 * @file 05-source/backend/server/src/modules/learner/keep-level/service.ts
 * @purpose Học viên báo đã học xong 100% một cấp HSK 3+ → máy chủ lấy dải id của cấp từ manifest của chính máy chủ rồi để api.learner_keep_level tự kiểm gói còn hạn + tiến độ đã lưu; không có manifest → không giữ (an toàn)
 * @exports run
 * @reuses core/zh/level-ranges, core/db/with-request, ./db
 * @standards SEC-04 (không tin số liệu từ trình duyệt), ADR-0019
 * @change openspec/changes/add-kept-levels
 */
import type { keepLevelContract } from "@classplay/schemas";
import type { AppDeps } from "../../../core/app/app-deps";
import type { AuthUser } from "../../../core/auth/auth-plugin";
import { withLearnerRequest } from "../../../core/db/with-request";
import type { RouteInput } from "../../../core/http/route-from-contract";
import { readLevelRanges } from "../../../core/zh/level-ranges";
import { query } from "./db";

/** Giữ cấp nếu đủ điều kiện. */
export async function run(input: RouteInput<typeof keepLevelContract>, deps: AppDeps, user: AuthUser) {
  const dir = deps.zhPacksDir ?? deps.assistant?.packsDir;
  const ranges = dir ? await readLevelRanges(dir, input.body.level) : [];
  if (ranges.length === 0) return { kept: false };
  const kept = await withLearnerRequest(deps.pool, user.id, (tx) => query(tx, input.body.level, ranges));
  return { kept };
}
