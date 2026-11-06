/**
 * @file 05-source/backend/server/src/modules/public/get-i18n/service.ts
 * @purpose Use-case `get-i18n`: bản dịch tiếng Anh đã xuất bản dạng khoá → chữ (công khai, không ngữ cảnh)
 * @exports run
 * @reuses core/db/with-request
 * @standards CC-04, CC-12
 * @change openspec/changes/add-translation-manager
 */
import type { getI18nContract } from "@classplay/schemas";
import type { AppDeps } from "../../../core/app/app-deps";
import { withPublicRequest } from "../../../core/db/with-request";
import type { RouteInput } from "../../../core/http/route-from-contract";
import { query } from "./db";

/** Bản dịch công khai. */
export async function run(_input: RouteInput<typeof getI18nContract>, deps: AppDeps) {
  const rows = await withPublicRequest(deps.pool, (tx) => query(tx));
  return { en: Object.fromEntries(rows.map((r) => [r.key, r.en])) };
}
