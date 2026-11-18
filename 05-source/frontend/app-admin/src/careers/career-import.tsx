/**
 * @file 05-source/frontend/app-admin/src/careers/career-import.tsx
 * @purpose Nhập Excel một nghề: chọn tệp → server đọc + xem trước (chưa ghi) → hiện lỗi theo trang/dòng (bằng chữ, dễ sửa) HOẶC tóm tắt thay đổi (số bài/từ/mẫu câu/thoại trước → sau, bài thêm/bớt/đổi) → "Áp dụng" (server đọc + kiểm lại) → tải lại
 * @exports CareerImport
 * @reuses api-client (importCareerPreview, importCareerApply, toUserMessageKey), file-io (toBase64), i18n/t
 * @standards SEC-25 (tệp là dữ liệu; server kiểm), UX (xem trước rồi mới ghi, trạng thái bằng chữ), WCAG (role=status/alert)
 * @change openspec/changes/add-career-content
 */
import { importCareerApply, importCareerPreview, toUserMessageKey } from "@classplay/api-client";
import { CAREER_FILE_MAX, type CareerProblem } from "@classplay/schemas";
import { useState, type ChangeEvent, type ReactNode } from "react";
import { toBase64 } from "../file-io";
import { t } from "../i18n/t";

type Preview = Extract<Awaited<ReturnType<typeof importCareerPreview>>, { ok: true }>["value"];
type Counts = NonNullable<Preview["after"]>;
/** Các ô số đếm: khoá dịch + cách lấy số (không truy cập khoá động). */
const TILES: readonly { readonly label: string; readonly of: (c: Counts) => number }[] = [
  { label: "lessons", of: (c) => c.lessons }, { label: "vocab", of: (c) => c.vocab }, { label: "phrases", of: (c) => c.phrases }, { label: "dialogue", of: (c) => c.dialogue },
];

/** Bảng lỗi theo trang/dòng. */
function Problems({ list }: { readonly list: readonly CareerProblem[] }): ReactNode {
  return (
    <div className="ad-scroll"><table className="ad-table" data-testid="career-problems">
      <thead><tr><th>{t("admin.careers.sheet")}</th><th>{t("admin.careers.row")}</th><th>{t("admin.careers.problem")}</th></tr></thead>
      <tbody>{list.map((p, i) => (
        <tr key={i}><td>{p.sheet || "—"}</td><td>{p.row || "—"}</td><td>{t(`admin.careers.reason.${p.reason}`)}{p.detail ? ` · ${p.detail}` : ""}</td></tr>
      ))}</tbody>
    </table></div>
  );
}

/** Số đếm trước → sau. */
function Changes({ before, after }: { readonly before: Counts | null; readonly after: Counts }): ReactNode {
  return (
    <ul className="ad-tiles">{TILES.map((k) => (
      <li key={k.label} className="ad-card ad-tile"><strong>{k.of(after)}</strong><span>{t(`admin.careers.count.${k.label}`)}{before ? ` · ${t("admin.careers.was", { n: k.of(before) })}` : ""}</span></li>
    ))}</ul>
  );
}

/** Danh sách bài thêm / bớt / đổi. */
function LessonDiff({ diff }: { readonly diff: Preview["lessons"] }): ReactNode {
  const groups = [["added", diff.added], ["changed", diff.changed], ["removed", diff.removed]] as const;
  const shown = groups.filter(([, list]) => list.length > 0);
  if (shown.length === 0) return <p className="ad-muted">{t("admin.careers.noLessonChange")}</p>;
  return <ul className="ad-list">{shown.map(([k, list]) => <li key={k}><b>{t(`admin.careers.diff.${k}`)}:</b> {list.join(" · ")}</li>)}</ul>;
}

/** Kết quả xem trước. */
function PreviewView({ p, busy, onApply, onCancel }: { readonly p: Preview; readonly busy: boolean; readonly onApply: () => void; readonly onCancel: () => void }): ReactNode {
  if (!p.doc || !p.after) {
    return (<div className="ad-stack" role="alert"><p className="ad-error">{t("admin.careers.fixFirst", { n: p.problems.length })}</p><Problems list={p.problems} /><button type="button" className="cp-button" onClick={onCancel}>{t("admin.careers.pickAgain")}</button></div>);
  }
  return (
    <div className="ad-stack" role="status" data-testid="career-preview">
      <p className="ad-guide__lead">{p.doc.meta.icon} {p.doc.meta.title} — {t(p.isNew ? "admin.careers.willCreate" : "admin.careers.willReplace")}</p>
      <Changes before={p.before} after={p.after} />
      <LessonDiff diff={p.lessons} />
      <div className="ad-inline">
        <button type="button" className="cp-button cp-button--primary" disabled={busy} onClick={onApply} data-testid="career-apply">{t("admin.careers.apply")}</button>
        <button type="button" className="cp-button ad-ghost" disabled={busy} onClick={onCancel}>{t("admin.careers.cancel")}</button>
      </div>
    </div>
  );
}

/** Khung nhập Excel (một nghề mỗi tệp). */
export function CareerImport({ onApplied }: { readonly onApplied: (id: string) => void }): ReactNode {
  const [file, setFile] = useState<string | null>(null);
  const [preview, setPreview] = useState<Preview | null>(null);
  const [note, setNote] = useState("");
  const [busy, setBusy] = useState(false);
  const reset = (): void => { setFile(null); setPreview(null); };
  const pick = (e: ChangeEvent<HTMLInputElement>): void => {
    const input = e.target;
    const f = input.files?.[0];
    input.value = ""; // chọn lại cùng tệp sau khi sửa vẫn kích hoạt change
    if (!f) return;
    if (f.size > CAREER_FILE_MAX) { setNote(t("admin.careers.tooBig")); return; }
    setBusy(true); setNote(""); setPreview(null);
    void toBase64(f).then(async (b64) => {
      const r = await importCareerPreview({ body: { file: b64 } });
      setBusy(false);
      if (r.ok) { setFile(b64); setPreview(r.value); } else setNote(t(toUserMessageKey(r.error)));
    });
  };
  const apply = (): void => {
    if (!file) return;
    setBusy(true);
    void importCareerApply({ body: { file } }).then((r) => {
      setBusy(false);
      if (r.ok) { reset(); setNote(t("admin.careers.applied", { n: r.value.phrases.toLocaleString("vi-VN") })); onApplied(r.value.id); } else setNote(t(toUserMessageKey(r.error)));
    });
  };
  return (
    <div className="ad-card ad-stack" data-testid="career-import">
      <label className="ad-field">{t("admin.careers.importLabel")}<input type="file" accept=".xlsx,application/vnd.openxmlformats-officedocument.spreadsheetml.sheet" onChange={pick} disabled={busy} data-testid="career-file" /></label>
      {busy && <p className="ad-muted" role="status">{t("admin.careers.reading")}</p>}
      {note && <p className="ad-muted" role="status">{note}</p>}
      {preview && <PreviewView p={preview} busy={busy} onApply={apply} onCancel={reset} />}
    </div>
  );
}
