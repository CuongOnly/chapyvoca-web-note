/**
 * @file 05-source/frontend/api-client/src/endpoints/admin/get-admin-activity-stats.api.ts
 * @purpose Gọi GET /api/admin/activity qua request() chung (kiểm Zod hai chiều, lỗi → Result)
 * @exports getAdminActivityStats
 * @reuses http/request, schemas (getAdminActivityStatsContract)
 * @standards CC-05
 * @change openspec/changes/add-admin-activity
 */
import { getAdminActivityStatsContract } from "@classplay/schemas";
import { request, type RequestInput, type RequestOptions } from "../../http/request";

/** GET /api/admin/activity. */
export function getAdminActivityStats(input: RequestInput = {}, options: RequestOptions = {}) {
  return request(getAdminActivityStatsContract, input, options);
}
