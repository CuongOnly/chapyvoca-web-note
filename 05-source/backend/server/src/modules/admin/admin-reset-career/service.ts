/**
 * @file 05-source/backend/server/src/modules/admin/admin-reset-career/service.ts
 * @purpose Chạy `admin-reset-career`: bỏ bản sửa của một nghề (về gói gốc), xoá đệm
 * @exports run
 * @reuses core/zh/careers-store, ./db
 * @standards SEC-04
 * @change openspec/changes/add-career-content
 */
import type { adminResetCareerContract } from "@classplay/schemas";
import type { AppDeps } from "../../../core/app/app-deps";
import type { AuthUser } from "../../../core/auth/auth-plugin";
import { withAdminRequest } from "../../../core/db/with-request";
import type { RouteInput } from "../../../core/http/route-from-contract";
import { invalidateCareers } from "../../../core/zh/careers-store";
import { query } from "./db";

/** Chạy `admin-reset-career`. */
export async function run(input: RouteInput<typeof adminResetCareerContract>, deps: AppDeps, user: AuthUser) {
  await withAdminRequest(deps.pool, user.id, (tx) => query(tx, input.body.id));
  invalidateCareers();
  return { ok: true as const };
}
