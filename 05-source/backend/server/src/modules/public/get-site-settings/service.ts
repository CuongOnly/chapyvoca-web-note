/**
 * @file 05-source/backend/server/src/modules/public/get-site-settings/service.ts
 * @purpose Use-case `get-site-settings`: chạy db.ts trong withPublicRequest (không ngữ cảnh) rồi định hình phản hồi. Không SQL, không HTTP.
 * @exports run
 * @reuses core/db/with-request
 * @standards CC-04, CC-08, CC-12, SEC-04
 * @change openspec/changes/add-admin-console
 */
import { resolveSettings } from "@classplay/schemas";
import type { AppDeps } from "../../../core/app/app-deps";
import { withPublicRequest } from "../../../core/db/with-request";
import type { RouteInput } from "../../../core/http/route-from-contract";
import type { getSiteSettingsContract } from "@classplay/schemas";
import { query } from "./db";

/** Chạy `get-site-settings`. */
export async function run(_input: RouteInput<typeof getSiteSettingsContract>, deps: AppDeps) {
  const out = await withPublicRequest(deps.pool, (tx) => query(tx));
  return ((rows) => ({ values: resolveSettings(Object.fromEntries(rows.map((r) => [r.key, r.value]))) }))(out);
}
