/**
 * @file 05-source/backend/server/src/modules/sessions/award-points/service.ts
 * @purpose Use-case `award-points`: chạy db.ts trong withRequest(trường, người dùng) rồi định hình phản hồi. Không SQL, không HTTP.
 * @exports run
 * @reuses core/db/with-request
 * @standards CC-04, CC-08, CC-12, SEC-04
 * @change openspec/changes/server-core
 */
import type { AppDeps } from "../../../core/app/app-deps";
import type { AuthUser } from "../../../core/auth/auth-plugin";
import { withRequest } from "../../../core/db/with-request";
import type { RouteInput } from "../../../core/http/route-from-contract";
import type { awardPointsContract } from "@classplay/schemas";
import { query } from "./db";

/** Chạy `award-points` cho người dùng đã xác thực. */
export async function run(input: RouteInput<typeof awardPointsContract>, deps: AppDeps, user: AuthUser) {
  const out = await withRequest(deps.pool, { schoolId: user.schoolId, userId: user.id }, (tx) => query(tx, { sessionId: input.params.sessionId, ...input.body }));
  return ((eventId) => ({ eventId }))(out);
}
