/**
 * @file 05-source/backend/server/src/modules/sessions/start-session/service.ts
 * @purpose Use-case `start-session`: chạy db.ts trong withRequest(trường, người dùng) rồi định hình phản hồi. Không SQL, không HTTP.
 * @exports run
 * @reuses core/db/with-request
 * @standards CC-04, CC-08, CC-12, SEC-04
 * @change openspec/changes/server-core
 */
import type { AppDeps } from "../../../core/app/app-deps";
import type { AuthUser } from "../../../core/auth/auth-plugin";
import { withRequest } from "../../../core/db/with-request";
import type { RouteInput } from "../../../core/http/route-from-contract";
import type { startSessionContract } from "@classplay/schemas";
import { query } from "./db";

/** Chạy `start-session` cho người dùng đã xác thực. */
export async function run(input: RouteInput<typeof startSessionContract>, deps: AppDeps, user: AuthUser) {
  const out = await withRequest(deps.pool, { schoolId: user.schoolId, userId: user.id }, (tx) => query(tx, input.body));
  return ((sessionId) => ({ sessionId }))(out);
}
