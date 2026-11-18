/**
 * @file 05-source/backend/server/src/modules/public/get-careers/service.ts
 * @purpose Chạy `get-careers`: chỉ mục Học theo nghề hiện hành (gói tĩnh + bản sửa của quản trị, đệm 60 s)
 * @exports run
 * @reuses core/zh/careers-store
 * @standards ADR-0015, PERFORMANCE §3
 * @change openspec/changes/add-career-content
 */
import type { getCareersContract } from "@classplay/schemas";
import type { AppDeps } from "../../../core/app/app-deps";
import type { RouteInput } from "../../../core/http/route-from-contract";
import { currentCareers, toIndex } from "../../../core/zh/careers-store";

/** Chạy `get-careers`. */
export async function run(_input: RouteInput<typeof getCareersContract>, deps: AppDeps) {
  return toIndex(await currentCareers(deps.pool, deps.zhPacksDir ?? deps.assistant?.packsDir));
}
