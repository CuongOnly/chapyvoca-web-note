/**
 * @file 05-source/backend/server/src/modules/admin/import-career-apply/service.ts
 * @purpose Chạy `import-career-apply`: đọc + kiểm LẠI tệp (không tin bản xem trước), còn lỗi → 400; hợp lệ → lưu bản sửa của nghề, xoá đệm (học viên thấy ngay)
 * @exports run
 * @reuses core/excel/read-careers-workbook, core/zh/careers-store, ./db
 * @standards SEC-04, SEC-25
 * @change openspec/changes/add-career-content
 */
import type { importCareerApplyContract } from "@classplay/schemas";
import type { AppDeps } from "../../../core/app/app-deps";
import type { AuthUser } from "../../../core/auth/auth-plugin";
import { withAdminRequest } from "../../../core/db/with-request";
import { readCareerWorkbook } from "../../../core/excel/read-careers-workbook";
import { HttpError } from "../../../core/http/http-error";
import type { RouteInput } from "../../../core/http/route-from-contract";
import { countsOf, currentCareers, invalidateCareers, keepDrills } from "../../../core/zh/careers-store";
import { query } from "./db";

const BAD_REQUEST = 400;

/** Chạy `import-career-apply`. */
export async function run(input: RouteInput<typeof importCareerApplyContract>, deps: AppDeps, user: AuthUser) {
  const read = await readCareerWorkbook(Buffer.from(input.body.file, "base64"));
  if (!read.ok) throw new HttpError(BAD_REQUEST, "error.file.invalid");
  const imported = read.value.doc;
  if (!imported) throw new HttpError(BAD_REQUEST, "error.validation");
  const prev = (await currentCareers(deps.pool, deps.zhPacksDir ?? deps.assistant?.packsDir, true)).find((c) => c.doc.meta.id === imported.meta.id)?.doc;
  const doc = keepDrills(imported, prev); // Excel không chứa bài tập tình huống → giữ bài tập hiện có
  await withAdminRequest(deps.pool, user.id, (tx) => query(tx, doc));
  invalidateCareers();
  const c = countsOf(doc);
  return { id: doc.meta.id, lessons: c.lessons, phrases: c.phrases };
}
