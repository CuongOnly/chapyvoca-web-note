/**
 * @file 05-source/backend/server/src/modules/admin/get-admin-career/service.ts
 * @purpose Chạy `get-admin-career`: một nghề trọn vẹn (bản mới nhất, không đệm) cho trang quản trị; mã không có → 404
 * @exports run
 * @reuses core/zh/careers-store
 * @standards ADR-0015
 * @change openspec/changes/add-career-content
 */
import type { getAdminCareerContract } from "@classplay/schemas";
import type { AppDeps } from "../../../core/app/app-deps";
import { HttpError } from "../../../core/http/http-error";
import type { RouteInput } from "../../../core/http/route-from-contract";
import { currentCareers } from "../../../core/zh/careers-store";

const NOT_FOUND = 404;

/** Chạy `get-admin-career`. */
export async function run(input: RouteInput<typeof getAdminCareerContract>, deps: AppDeps) {
  const all = await currentCareers(deps.pool, deps.zhPacksDir ?? deps.assistant?.packsDir, true);
  const hit = all.find((s) => s.doc.meta.id === input.params.id);
  if (!hit) throw new HttpError(NOT_FOUND, "error.notFound");
  return { meta: hit.doc.meta, pack: hit.doc.pack, edited: hit.edited };
}
