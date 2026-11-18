/**
 * @file 05-source/backend/server/src/modules/public/get-career/service.ts
 * @purpose Chạy `get-career`: gói một nghề hiện hành (bản sửa của quản trị nếu có); mã không có → 404
 * @exports run
 * @reuses core/zh/careers-store
 * @standards ADR-0015, PERFORMANCE §3
 * @change openspec/changes/add-career-content
 */
import type { getCareerContract } from "@classplay/schemas";
import type { AppDeps } from "../../../core/app/app-deps";
import { HttpError } from "../../../core/http/http-error";
import type { RouteInput } from "../../../core/http/route-from-contract";
import { currentCareers } from "../../../core/zh/careers-store";

const NOT_FOUND = 404;

/** Chạy `get-career`. */
export async function run(input: RouteInput<typeof getCareerContract>, deps: AppDeps) {
  const all = await currentCareers(deps.pool, deps.zhPacksDir ?? deps.assistant?.packsDir);
  const hit = all.find((s) => s.doc.meta.id === input.params.id);
  if (!hit) throw new HttpError(NOT_FOUND, "error.notFound");
  return hit.doc.pack;
}
