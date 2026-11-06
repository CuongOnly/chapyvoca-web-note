/**
 * @file 05-source/frontend/app-admin/src/translations/import-panel.tsx
 * @purpose Nhập Excel bản dịch: chọn tệp .xlsx (≤ 2 MB) → server xem trước từng dòng (mới / đổi / giữ nguyên / từ chối + lý do) → xác nhận áp các dòng hợp lệ
 * @exports ImportPanel
 * @reuses api-client (importMessagesPreview, importMessagesApply, toUserMessageKey), i18n/t
 * @standards SEC-25 (server kiểm lại; client chỉ hiển thị), ADR-0013 §4, rule 7
 * @change openspec/changes/add-translation-manager
 */
import { importMessagesApply, importMessagesPreview, toUserMessageKey } from "@classplay/api-client";
import { useState, type ChangeEvent } from "react";
import { t } from "../i18n/t";

/** Một dòng xem trước. */
interface PreviewRow { readonly row: number; readonly key: string; readonly en: string; readonly status: string; readonly reason: string | null }

const MAX_BYTES = 2_000_000;

/** Tệp → base64 (không đọc vào DOM). */
async function toBase64(file: File): Promise<string> {
  const bytes = new Uint8Array(await file.arrayBuffer());
  let bin = "";
  for (const b of bytes) bin += String.fromCharCode(b);
  return btoa(bin);
}

/** Bảng nhập. */
export function ImportPanel({ onApplied }: { readonly onApplied: () => void }) {
  const [rows, setRows] = useState<readonly PreviewRow[] | null>(null);
  const [note, setNote] = useState("");
  const pick = (e: ChangeEvent<HTMLInputElement>): void => {
    const file = e.currentTarget.files?.[0];
    if (!file) return;
    if (file.size > MAX_BYTES) { setNote(t("error.file.invalid")); return; }
    void toBase64(file).then((b64) => importMessagesPreview({ body: { file: b64 } })).then((r) => {
      if (r.ok) { setRows(r.value.rows); setNote(""); } else setNote(t(r.error.errorKey === "error.file.invalid" ? "error.file.invalid" : toUserMessageKey(r.error)));
    });
  };
  const usable = rows?.filter((r) => r.status === "new" || r.status === "changed") ?? [];
  const apply = (): void => {
    void importMessagesApply({ body: { rows: usable.map((r) => ({ key: r.key, en: r.en })) } }).then((r) => {
      if (!r.ok) { setNote(t(toUserMessageKey(r.error))); return; }
      setNote(t("admin.i18n.applied", { applied: r.value.applied, rejected: r.value.rejected }));
      setRows(null);
      onApplied();
    });
  };
  return (
    <section className="cp-card ad-group">
      <label>{t("admin.i18n.import")}<input type="file" accept=".xlsx,application/vnd.openxmlformats-officedocument.spreadsheetml.sheet" onChange={pick} /></label>
      {rows && (
        <>
          <ul className="ad-list">{rows.filter((r) => r.status !== "unchanged").map((r) => (
            <li key={r.row}>{t("admin.i18n.row", { row: r.row })} <code>{r.key}</code> — {t("admin.i18n.status." + r.status)}{r.reason ? " (" + t("admin.i18n.problem." + r.reason) + ")" : ""}</li>
          ))}</ul>
          <button type="button" className="cp-button" disabled={usable.length === 0} onClick={apply}>{t("admin.i18n.apply", { count: usable.length })}</button>
        </>
      )}
      <p className="ad-note" role="status">{note}</p>
    </section>
  );
}
