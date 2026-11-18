/**
 * @file 05-source/backend/server/src/modules/admin/export-career/service.ts
 * @purpose Chạy `export-career`: tệp Excel của một nghề (bản hiện hành) hoặc tệp mẫu cho nghề mới (id null); mã không có → 404
 * @exports run
 * @reuses core/zh/careers-store, core/excel/careers-workbook
 * @standards SEC-25 (chống chèn công thức khi xuất)
 * @change openspec/changes/add-career-content
 */
import { XLSX_TYPE, type exportCareerContract } from "@classplay/schemas";
import type { AppDeps } from "../../../core/app/app-deps";
import { buildCareerWorkbook, SAMPLE_CAREER } from "../../../core/excel/careers-workbook";
import { HttpError } from "../../../core/http/http-error";
import type { RouteInput } from "../../../core/http/route-from-contract";
import { currentCareers } from "../../../core/zh/careers-store";

const NOT_FOUND = 404;
const DATE_LEN = 10;

/** Chạy `export-career`. */
export async function run(input: RouteInput<typeof exportCareerContract>, deps: AppDeps) {
  const day = new Date().toISOString().slice(0, DATE_LEN);
  const id = input.body.id;
  if (id === null) return { filename: `chapyvoca-nghe-mau-${day}.xlsx`, contentType: XLSX_TYPE, body: await buildCareerWorkbook(SAMPLE_CAREER) };
  const all = await currentCareers(deps.pool, deps.zhPacksDir ?? deps.assistant?.packsDir, true);
  const hit = all.find((s) => s.doc.meta.id === id);
  if (!hit) throw new HttpError(NOT_FOUND, "error.notFound");
  return { filename: `chapyvoca-nghe-${id}-${day}.xlsx`, contentType: XLSX_TYPE, body: await buildCareerWorkbook(hit.doc) };
}
