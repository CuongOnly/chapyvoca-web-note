/**
 * @file 05-source/backend/server/src/modules/admin/export-messages/service.ts
 * @purpose Use-case `export-messages`: đọc danh mục (khoá đang dùng; chỉ thiếu tiếng Anh hoặc toàn bộ) → tệp .xlsx tên có ngày
 * @exports run
 * @reuses core/excel/messages-workbook, core/db/with-request
 * @standards CC-04, CC-12, SEC-25, ADR-0013 §4
 * @change openspec/changes/add-translation-manager
 */
import { XLSX_TYPE, type exportMessagesContract } from "@classplay/schemas";
import type { AppDeps } from "../../../core/app/app-deps";
import type { AuthUser } from "../../../core/auth/auth-plugin";
import { withAdminRequest } from "../../../core/db/with-request";
import { buildMessagesWorkbook } from "../../../core/excel/messages-workbook";
import type { RouteInput } from "../../../core/http/route-from-contract";
import { query } from "./db";

const DATE_LEN = 10;

/** Tạo tệp xuất. */
export async function run(input: RouteInput<typeof exportMessagesContract>, deps: AppDeps, user: AuthUser) {
  const rows = (await withAdminRequest(deps.pool, user.id, (tx) => query(tx)))
    .filter((r) => r.status === "active" && (input.query.scope === "all" || r.en === ""));
  const day = new Date().toISOString().slice(0, DATE_LEN);
  return { filename: "chapyvoca-" + input.query.scope + "-" + day + ".xlsx", contentType: XLSX_TYPE, body: await buildMessagesWorkbook(rows) };
}
