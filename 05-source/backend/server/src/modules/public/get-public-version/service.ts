/**
 * @file 05-source/backend/server/src/modules/public/get-public-version/service.ts
 * @purpose Use-case `get-public-version`: chạy db.ts trong withPublicRequest (không ngữ cảnh) rồi định hình phản hồi. Không SQL, không HTTP.
 * @exports run
 * @reuses core/db/with-request
 * @standards CC-04, CC-08, CC-12, SEC-04
 * @change openspec/changes/add-admin-console
 */
import type { AppDeps } from "../../../core/app/app-deps";
import { withPublicRequest } from "../../../core/db/with-request";
import type { RouteInput } from "../../../core/http/route-from-contract";
import type { getPublicVersionContract } from "@classplay/schemas";
import { query } from "./db";

/** Chạy `get-public-version`. */
export async function run(_input: RouteInput<typeof getPublicVersionContract>, deps: AppDeps) {
  const out = await withPublicRequest(deps.pool, (tx) => query(tx));
  return ((rows) => ({ settings: rows[0]?.settings_version ?? 0, i18n: rows[0]?.i18n_version ?? 0 }))(out);
}
