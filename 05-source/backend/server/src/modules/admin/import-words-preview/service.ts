/**
 * @file 05-source/backend/server/src/modules/admin/import-words-preview/service.ts
 * @purpose Use-case `import-words-preview`: đọc .xlsx với giới hạn (tệp hỏng/độc hại → 400 error.file.invalid), kiểm từng dòng bằng zhWordSchema (chữ Hán 1–12 chữ, có pinyin + nghĩa), dòng trùng chữ Hán trong tệp bị loại, so với từ điển → mới / đổi / giữ nguyên / từ chối + lý do (tên trường sai); không ghi gì
 * @exports run, previewWordRows, PreviewWordRow
 * @reuses core/excel/words-workbook (readWordsWorkbook), @classplay/schemas (zhWordSchema), ./db
 * @standards CC-04, CC-12, SEC-25, ADR-0013 §4
 * @change openspec/changes/add-dictionary-excel
 */
import { zhWordSchema, type importWordsPreviewContract, type WordRow } from "@classplay/schemas";
import type { AppDeps } from "../../../core/app/app-deps";
import type { AuthUser } from "../../../core/auth/auth-plugin";
import { withAdminRequest } from "../../../core/db/with-request";
import { readWordsWorkbook } from "../../../core/excel/words-workbook";
import { HttpError } from "../../../core/http/http-error";
import type { RouteInput } from "../../../core/http/route-from-contract";
import { query, type Row } from "./db";

const BAD_REQUEST = 400;

/** Một dòng đã xem trước. */
export interface PreviewWordRow extends WordRow { readonly row: number; readonly status: "new" | "changed" | "unchanged" | "rejected"; readonly reason: string | null }

/** Trạng thái một dòng so với bản đang có. */
const statusOf = (w: WordRow, old: Row | undefined): PreviewWordRow["status"] => {
  if (!old) return "new";
  const same = old.pinyin === w.pinyin && old.meaning === w.meaning && old.word_type === w.wordType && old.han_viet === w.hanViet;
  return same ? "unchanged" : "changed";
};

/** Trạng thái của từng dòng nhập (dùng cả khi xem trước lẫn khi áp — không tin client). */
export function previewWordRows(rows: readonly (WordRow & { readonly row: number })[], existing: readonly Row[]): PreviewWordRow[] {
  const byZh = new Map(existing.map((w) => [w.zh, w]));
  const seen = new Set<string>();
  return rows.map((r) => {
    const { row, ...fields } = r;
    const parsed = zhWordSchema.safeParse(fields);
    if (!parsed.success) return { ...fields, row, status: "rejected", reason: `invalid_${String(parsed.error.issues[0]?.path[0] ?? "row")}` };
    if (seen.has(parsed.data.zh)) return { ...parsed.data, row, status: "rejected", reason: "duplicate" };
    seen.add(parsed.data.zh);
    return { ...parsed.data, row, status: statusOf(parsed.data, byZh.get(parsed.data.zh)), reason: null };
  });
}

/** Xem trước một tệp nhập. */
export async function run(input: RouteInput<typeof importWordsPreviewContract>, deps: AppDeps, user: AuthUser) {
  const parsed = await readWordsWorkbook(Buffer.from(input.body.file, "base64"));
  if (!parsed.ok) throw new HttpError(BAD_REQUEST, "error.file.invalid");
  const existing = await withAdminRequest(deps.pool, user.id, (tx) => query(tx));
  return { rows: previewWordRows(parsed.value, existing) };
}
