/**
 * @file 05-source/backend/server/src/modules/health/get-health/service.ts
 * @purpose Use-case `get-health`: { status: ok|degraded } (không lộ chi tiết hạ tầng) — không lộ lỗi
 * @exports run
 * @reuses modules/health/get-health/db
 * @standards CC-04, CC-08, SEC-01
 * @change openspec/changes/server-core
 */
import type { AppDeps } from "../../../core/app/app-deps";
import { query } from "./db";

/** Trạng thái dịch vụ. */
export async function run(_input: unknown, deps: AppDeps): Promise<{ status: "ok" | "degraded" }> {
  const up = await query(deps).catch(() => false);
  return { status: up ? "ok" : "degraded" };
}
