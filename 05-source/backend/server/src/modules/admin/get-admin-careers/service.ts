/**
 * @file 05-source/backend/server/src/modules/admin/get-admin-careers/service.ts
 * @purpose Chạy `get-admin-careers`: mọi nghề hiện hành (không đệm) + nguồn (bản gốc / đã sửa) + số đếm cho trang quản trị
 * @exports run
 * @reuses core/zh/careers-store
 * @standards ADR-0015
 * @change openspec/changes/add-career-content
 */
import type { getAdminCareersContract } from "@classplay/schemas";
import type { AppDeps } from "../../../core/app/app-deps";
import type { RouteInput } from "../../../core/http/route-from-contract";
import { countsOf, currentCareers } from "../../../core/zh/careers-store";

/** Chạy `get-admin-careers`. */
export async function run(_input: RouteInput<typeof getAdminCareersContract>, deps: AppDeps) {
  const all = await currentCareers(deps.pool, deps.zhPacksDir ?? deps.assistant?.packsDir, true);
  return { careers: all.map((s) => ({ meta: s.doc.meta, edited: s.edited, updatedAt: s.updatedAt, updatedBy: s.updatedBy, counts: countsOf(s.doc) })) };
}
