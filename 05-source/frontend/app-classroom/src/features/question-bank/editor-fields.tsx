/**
 * @file 05-source/frontend/app-classroom/src/features/question-bank/editor-fields.tsx
 * @purpose Ô nhập theo loại câu của trình soạn: trắc nghiệm (ô nhiều dòng + đánh dấu đáp án đúng, thêm phương án tới 6), Đúng/Sai, Ghép ảnh – từ (mỗi dòng: chọn ảnh — lưu nguyên tệp gốc vào kho ảnh, xem trước thu nhỏ bằng URL blob:, chú thích cho trợ năng, từ cần ghép)
 * @exports McqFields, TrueFalseFields, PictureFields
 * @reuses editor-model (Draft, PictureRow, MAX_OPTIONS), app/shell-context
 * @standards WCAG (nhãn cho mọi ô, ảnh có alt), MOB (≥ 48 px), rule 4 (thu hồi URL xem trước)
 * @change openspec/changes/add-picture-match
 */
import { useEffect, useState, type ReactNode } from "react";
import { useShell } from "../../app/shell-context";
import { MAX_OPTIONS, type Draft, type PictureRow } from "./editor-model";

type SetDraft = (patch: Partial<Draft>) => void;
const LETTER_A = 65;

/** Trắc nghiệm. */
export function McqFields({ d, set }: { readonly d: Draft; readonly set: SetDraft }): ReactNode {
  const { t } = useShell();
  const edit = (i: number, v: string): void => { set({ options: d.options.map((o, k) => (k === i ? v : o)) }); };
  const toggle = (i: number): void => { set({ correct: d.correct.includes(i) ? d.correct.filter((c) => c !== i) : [...d.correct, i] }); };
  return (
    <fieldset className="qe-group">
      <legend>{t("qedit.options")}</legend>
      {d.options.map((o, i) => (
        <div className="qe-option" key={i}>
          <label className="qe-correct"><input type="checkbox" checked={d.correct.includes(i)} onChange={() => { toggle(i); }} data-testid={`qe-correct-${String(i)}`} />{t("qedit.isCorrect", { letter: String.fromCharCode(LETTER_A + i) })}</label>
          <textarea className="cp-input qe-text" rows={2} value={o} aria-label={t("qedit.option", { letter: String.fromCharCode(LETTER_A + i) })} onChange={(e) => { edit(i, e.target.value); }} data-testid={`qe-option-${String(i)}`} maxLength={2000} />
        </div>
      ))}
      {d.options.length < MAX_OPTIONS && <button type="button" className="cp-button cp-button--quiet" onClick={() => { set({ options: [...d.options, ""] }); }}>{t("qedit.addOption")}</button>}
    </fieldset>
  );
}

/** Đúng/Sai. */
export function TrueFalseFields({ d, set }: { readonly d: Draft; readonly set: SetDraft }): ReactNode {
  const { t } = useShell();
  return (
    <fieldset className="qe-group" role="radiogroup">
      <legend>{t("qedit.answer")}</legend>
      <div className="cp-toolbar">
        {[true, false].map((v) => <button key={String(v)} type="button" role="radio" aria-checked={d.answer === v} className="cp-button cp-toggle" onClick={() => { set({ answer: v }); }}>{t(v ? "lesson.true" : "lesson.false")}</button>)}
      </div>
    </fieldset>
  );
}

/** Xem trước ảnh đã chọn (URL blob: thu hồi khi đổi/gỡ). */
function Thumb({ file, alt }: { readonly file: Blob | null; readonly alt: string }): ReactNode {
  const [url, setUrl] = useState<string | null>(null);
  useEffect(() => {
    if (!file) { setUrl(null); return undefined; }
    const u = URL.createObjectURL(file);
    setUrl(u);
    return () => { URL.revokeObjectURL(u); };
  }, [file]);
  return url ? <img className="qe-thumb" src={url} alt={alt} /> : <span className="qe-thumb qe-thumb--empty" aria-hidden="true">🖼️</span>;
}

/** Ghép ảnh – từ; `onImage(i, file)` lưu ảnh vào kho và đặt assetId. */
export function PictureFields({ d, set, files, onImage }: { readonly d: Draft; readonly set: SetDraft; readonly files: ReadonlyMap<number, Blob>; readonly onImage: (i: number, f: File) => void }): ReactNode {
  const { t } = useShell();
  const edit = (i: number, patch: Partial<PictureRow>): void => { set({ pictures: d.pictures.map((p, k) => (k === i ? { ...p, ...patch } : p)) }); };
  return (
    <fieldset className="qe-group">
      <legend>{t("qedit.pictures")}</legend>
      <p className="cp-hint">{t("qedit.picturesHint")}</p>
      {d.pictures.map((p, i) => (
        <div className="qe-pic" key={i} data-testid={`qe-pic-${String(i)}`}>
          <Thumb file={files.get(i) ?? null} alt={p.caption} />
          <label className="cp-button cp-button--quiet qe-file">{t(p.assetId ? "qedit.changeImage" : "qedit.pickImage")}
            <input type="file" accept="image/png,image/jpeg,image/webp,image/gif" hidden data-testid={`qe-image-${String(i)}`} onChange={(e) => { const input = e.currentTarget; const f = input.files?.[0]; if (f) onImage(i, f); input.value = ""; }} />
          </label>
          <input className="cp-input" value={p.caption} maxLength={300} placeholder={t("qedit.caption")} aria-label={t("qedit.caption")} onChange={(e) => { edit(i, { caption: e.target.value }); }} data-testid={`qe-caption-${String(i)}`} />
          <input className="cp-input" value={p.word} maxLength={200} placeholder={t("qedit.word")} aria-label={t("qedit.word")} onChange={(e) => { edit(i, { word: e.target.value }); }} data-testid={`qe-word-${String(i)}`} />
        </div>
      ))}
    </fieldset>
  );
}
