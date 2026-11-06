/**
 * @file 05-source/backend/server/src/modules/admin/import-messages-preview/service.ts
 * @purpose Use-case `import-messages-preview`: đọc .xlsx với giới hạn (tệp hỏng/độc hại → 400 error.file.invalid), so từng dòng với danh mục → mới / đổi / giữ nguyên / từ chối + lý do; không ghi gì
 * @exports run, previewRows
 * @reuses core/excel/read-messages-workbook, @classplay/schemas (checkTranslation)
 * @standards CC-04, CC-12, SEC-25, ADR-0013 §4
 * @change openspec/changes/add-translation-manager
 */
import { checkTranslation, type importMessagesPreviewContract } from "@classplay/schemas";
import type { AppDeps } from "../../../core/app/app-deps";
import type { AuthUser } from "../../../core/auth/auth-plugin";
import { withAdminRequest } from "../../../core/db/with-request";
import { readMessagesWorkbook, type ImportRow } from "../../../core/excel/read-messages-workbook";
import { HttpError } from "../../../core/http/http-error";
import type { RouteInput } from "../../../core/http/route-from-contract";
import type { Row } from "../get-messages/db";
import { query } from "./db";

const BAD_REQUEST = 400;

/** Trạng thái của từng dòng nhập. */
export function previewRows(rows: readonly ImportRow[], catalog: readonly Row[]) {
  const byKey = new Map(catalog.map((m) => [m.key, m]));
  return rows.map((r) => {
    const m = byKey.get(r.key);
    if (!m || m.status !== "active") return { row: r.row, key: r.key, en: r.en, status: "rejected" as const, reason: "unknown_key" };
    const c = checkTranslation(m.vi, r.en);
    if (!c.ok) return { row: r.row, key: r.key, en: r.en, status: "rejected" as const, reason: c.error };
    const status = c.value === m.en ? "unchanged" as const : m.en === "" ? "new" as const : "changed" as const;
    return { row: r.row, key: r.key, en: c.value, status, reason: null };
  });
}

/** Xem trước một tệp nhập. */
export async function run(input: RouteInput<typeof importMessagesPreviewContract>, deps: AppDeps, user: AuthUser) {
  const parsed = await readMessagesWorkbook(Buffer.from(input.body.file, "base64"));
  if (!parsed.ok) throw new HttpError(BAD_REQUEST, "error.file.invalid");
  const catalog = await withAdminRequest(deps.pool, user.id, (tx) => query(tx));
  return { rows: previewRows(parsed.value, catalog) };
}
