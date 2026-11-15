/**
 * @file 05-source/frontend/app-admin/src/words/words-excel.tsx
 * @purpose Excel cho từ điển: nút "Xuất Excel" (các dòng đang xem — từ đã thêm hoặc danh sách còn thiếu theo bộ lọc, tối đa 5000 dòng/tệp) và khung "Nhập Excel": chọn tệp → xem trước từng dòng (mới / đổi / giữ nguyên / từ chối + lý do) → "Áp N dòng hợp lệ" (server kiểm lại) → tải lại danh sách
 * @exports ExportWordsButton, WordsImport, EXPORT_MAX
 * @reuses api-client (exportWords, importWordsPreview, importWordsApply, toUserMessageKey), file-io (download, toBase64, MAX_UPLOAD_BYTES), i18n/t
 * @standards SEC-25 (tệp là dữ liệu; server kiểm), rule 8 (trạng thái bằng chữ), UX (xem trước rồi mới ghi)
 * @change openspec/changes/add-dictionary-excel
 */
import { exportWords, importWordsApply, importWordsPreview, toUserMessageKey } from "@classplay/api-client";
import type { WordRow } from "@classplay/schemas";
import { useState, type ChangeEvent, type ReactNode } from "react";
import { download, MAX_UPLOAD_BYTES, toBase64 } from "../file-io";
import { t } from "../i18n/t";

/** Số dòng tối đa mỗi tệp xuất (khớp hợp đồng). */
export const EXPORT_MAX = 5000;

/** Một dòng xem trước. */
interface PreviewRow extends WordRow { readonly row: number; readonly status: string; readonly reason: string | null }

/** Nút xuất các dòng đang xem. */
export function ExportWordsButton({ scope, rows }: { readonly scope: "saved" | "gaps"; readonly rows: readonly WordRow[] }): ReactNode {
  const [note, setNote] = useState("");
  const go = (): void => {
    void exportWords({ scope, rows: rows.slice(0, EXPORT_MAX) }).then((r) => {
      if (r.ok) { download(r.value.blob, r.value.filename); setNote(""); } else setNote(t(toUserMessageKey(r.error)));
    });
  };
  return (
    <span className="ad-inline">
      <button type="button" className="cp-button" disabled={rows.length === 0} onClick={go} data-testid={`words-export-${scope}`}>{t("admin.wordsx.export", { n: Math.min(rows.length, EXPORT_MAX) })}</button>
      {note && <span className="ad-error" role="alert">{note}</span>}
    </span>
  );
}

/** Danh sách dòng xem trước (bỏ dòng giữ nguyên). */
function PreviewList({ rows }: { readonly rows: readonly PreviewRow[] }): ReactNode {
  return (
    <ul className="ad-list" data-testid="words-preview">{rows.filter((r) => r.status !== "unchanged").map((r) => (
      <li key={r.row}>{t("admin.i18n.row", { row: r.row })} <span lang="zh">{r.zh}</span> — {t("admin.i18n.status." + r.status)}{r.reason ? " (" + t("admin.wordsx.problem." + r.reason) + ")" : ""}</li>
    ))}</ul>
  );
}

/** Khung nhập Excel. */
export function WordsImport({ onApplied }: { readonly onApplied: () => void }): ReactNode {
  const [rows, setRows] = useState<readonly PreviewRow[] | null>(null);
  const [note, setNote] = useState("");
  const pick = (e: ChangeEvent<HTMLInputElement>): void => {
    const file = e.currentTarget.files?.[0];
    if (!file) return;
    if (file.size > MAX_UPLOAD_BYTES) { setNote(t("error.file.invalid")); return; }
    void toBase64(file).then((b64) => importWordsPreview({ body: { file: b64 } })).then((r) => {
      if (r.ok) { setRows(r.value.rows); setNote(""); } else setNote(t(r.error.errorKey === "error.file.invalid" ? "error.file.invalid" : toUserMessageKey(r.error)));
    });
  };
  const usable = rows?.filter((r) => r.status === "new" || r.status === "changed") ?? [];
  const apply = (): void => {
    void importWordsApply({ body: { rows: usable.map(({ zh, pinyin, meaning, wordType, hanViet }) => ({ zh, pinyin, meaning, wordType, hanViet })) } }).then((r) => {
      if (!r.ok) { setNote(t(toUserMessageKey(r.error))); return; }
      setNote(t("admin.i18n.applied", { applied: r.value.applied, rejected: r.value.rejected }));
      setRows(null);
      onApplied();
    });
  };
  return (
    <section className="cp-card ad-group" data-testid="words-import">
      <p className="ad-muted">{t("admin.wordsx.hint")}</p>
      <label>{t("admin.i18n.import")}<input type="file" accept=".xlsx,application/vnd.openxmlformats-officedocument.spreadsheetml.sheet" onChange={pick} data-testid="words-file" /></label>
      {rows && (
        <>
          <PreviewList rows={rows} />
          <button type="button" className="cp-button" disabled={usable.length === 0} onClick={apply} data-testid="words-apply">{t("admin.i18n.apply", { count: usable.length })}</button>
        </>
      )}
      <p className="ad-note" role="status">{note}</p>
    </section>
  );
}
