/**
 * @file 05-source/frontend/app-admin/src/content/content-import.tsx
 * @purpose Nhập Excel (.xlsx ≤ 2 MB) cho gói HSK/Ngữ pháp: xem trước số dòng thêm/sửa/giữ nguyên/từ chối + lý do trước khi áp dụng
 * @exports ContentImport
 * @reuses @classplay/api-client (importPackPreview, importPackApply), file-io (toBase64, MAX_UPLOAD_BYTES)
 * @standards SEC-25, UX, MOB
 * @change openspec/changes/add-admin-hsk-cms
 */
import { importPackApply, importPackPreview } from "@classplay/api-client";
import { useState, type ChangeEvent, type ReactNode } from "react";
import { MAX_UPLOAD_BYTES, toBase64 } from "../file-io";

const MAX_BAD_SHOWN = 20;

interface PreviewState {
  readonly fileB64: string;
  readonly counts: { readonly added: number; readonly changed: number; readonly unchanged: number; readonly rejected: number };
  readonly badRows: readonly { readonly row: number; readonly label: string; readonly reason: string | null }[];
}

/** Bảng tóm tắt kết quả xem trước. */
function PreviewBox({ preview, busy, onApply, onCancel }: {
  readonly preview: PreviewState; readonly busy: boolean; readonly onApply: () => void; readonly onCancel: () => void;
}): ReactNode {
  const ready = preview.counts.added + preview.counts.changed > 0;
  return (
    <div className="cp-stack">
      <p role="status">
        Mới: <strong>{preview.counts.added}</strong> · Đổi: <strong>{preview.counts.changed}</strong> · Giữ nguyên: <strong>{preview.counts.unchanged}</strong> · Lỗi: <strong>{preview.counts.rejected}</strong>
      </p>
      {preview.badRows.length > 0 && (
        <ul>{preview.badRows.map((b) => <li key={b.row}>Dòng {b.row} ({b.label || "trống"}): {b.reason ?? "lỗi"}</li>)}</ul>
      )}
      <div className="cp-toolbar">
        <button type="button" className="cp-button cp-button--primary" disabled={busy || !ready} onClick={onApply}>{busy ? "Đang lưu…" : "Áp dụng thay đổi"}</button>
        <button type="button" className="cp-button" onClick={onCancel} disabled={busy}>Huỷ</button>
      </div>
    </div>
  );
}

/** Khung chọn tệp Excel → xem trước → áp dụng. */
export function ContentImport({ packKey, onApplied }: { readonly packKey: string; readonly onApplied: () => void }): ReactNode {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [msg, setMsg] = useState<string | null>(null);
  const [preview, setPreview] = useState<PreviewState | null>(null);
  const pick = async (e: ChangeEvent<HTMLInputElement>): Promise<void> => {
    const input = e.currentTarget;
    const file = input.files?.[0];
    input.value = "";
    if (!file) return;
    setError(null); setMsg(null); setPreview(null);
    if (file.size > MAX_UPLOAD_BYTES) { setError("Tệp vượt quá 2 MB."); return; }
    setBusy(true);
    const fileB64 = await toBase64(file);
    const r = await importPackPreview({ packKey, file: fileB64 });
    setBusy(false);
    if (!r.ok) { setError("Tệp Excel không hợp lệ (kiểm tra đúng cột và không chứa công thức)."); return; }
    setPreview({ fileB64, counts: r.value.counts, badRows: r.value.rows.filter((x) => x.status === "rejected").slice(0, MAX_BAD_SHOWN) });
  };
  const apply = async (): Promise<void> => {
    if (!preview) return;
    setBusy(true); setError(null);
    const r = await importPackApply({ packKey, file: preview.fileB64 });
    setBusy(false);
    if (!r.ok) { setError("Áp dụng thất bại."); return; }
    setPreview(null);
    setMsg(`Đã lưu ${String(r.value.applied)} dòng hợp lệ (bỏ qua ${String(r.value.rejected)} dòng lỗi).`);
    onApplied();
  };
  return (
    <div className="cp-card cp-stack" data-testid="content-import">
      <label className="cp-field"><span>Nhập từ tệp Excel (.xlsx, dùng đúng cột từ nút Xuất Excel)</span><input type="file" accept=".xlsx" onChange={(e) => { void pick(e); }} disabled={busy} /></label>
      {error && <p className="ad-error" role="alert">{error}</p>}
      {msg && <p role="status">{msg}</p>}
      {preview && <PreviewBox preview={preview} busy={busy} onApply={() => { void apply(); }} onCancel={() => { setPreview(null); }} />}
    </div>
  );
}
