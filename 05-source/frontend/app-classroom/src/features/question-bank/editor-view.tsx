/**
 * @file 05-source/frontend/app-classroom/src/features/question-bank/editor-view.tsx
 * @purpose Trình "Soạn câu hỏi" trong thẻ Câu hỏi (bảng thiết lập, không chiếu lên): chọn loại (Trắc nghiệm / Đúng–Sai / Ghép ảnh – từ), câu hỏi + giải thích nhiều dòng, ô theo loại; ảnh chọn ra được lưu NGAY vào kho ảnh trên máy (nguyên tệp gốc); Lưu → kiểm bằng schema → ngân hàng câu hỏi; Huỷ → xoá ảnh vừa tải mà chưa dùng
 * @exports QuestionEditor
 * @reuses editor-model, editor-fields, @classplay/storage (AssetRepo, Repos), app/shell-context
 * @standards UX-01 (một hành động chính: Lưu), CC-05 (lỗi → thông báo), rule 4 (dọn ảnh bỏ dở), ADR-0020
 * @change openspec/changes/add-picture-match
 */
import type { Subject } from "@classplay/contracts";
import type { AssetRepo, Repos } from "@classplay/storage";
import { useState, type ReactNode } from "react";
import { useShell } from "../../app/shell-context";
import { McqFields, PictureFields, TrueFalseFields } from "./editor-fields";
import { newQuestionId } from "./bank-list";
import { buildQuestion, emptyDraft, type Draft, type EditorKind } from "./editor-model";

const KINDS: readonly EditorKind[] = ["mcq", "truefalse", "picture"];

/** Ảnh đã tải trong phiên soạn: chỉ số dòng → tệp (xem trước) + mã đã lưu. */
function useImages(assets: AssetRepo, setDraft: (f: (d: Draft) => Draft) => void) {
  const [files, setFiles] = useState<ReadonlyMap<number, Blob>>(new Map());
  const [uploaded, setUploaded] = useState<readonly string[]>([]);
  const [error, setError] = useState<string | null>(null);
  const onImage = (i: number, f: File): void => {
    void assets.put(f).then((r) => {
      if (!r.ok) { setError(r.error); return; }
      setError(null);
      setUploaded((u) => [...u, r.value]);
      setFiles((m) => new Map(m).set(i, f));
      setDraft((d) => ({ ...d, pictures: d.pictures.map((p, k) => (k === i ? { ...p, assetId: r.value, caption: p.caption || f.name.replace(/\.[^.]+$/u, "") } : p)) }));
    }, () => { setError("save"); });
  };
  /** Xoá ảnh đã tải mà câu hỏi không dùng. */
  const prune = (keep: readonly (string | null)[]): void => { for (const id of uploaded) if (!keep.includes(id)) void assets.remove(id).catch(() => undefined); };
  return { files, onImage, prune, imageError: error };
}

/** Trình soạn; `onDone(id)` khi đã lưu câu `id`, `onDone(null)` khi huỷ. */
export function QuestionEditor(props: { readonly repos: Repos; readonly assets: AssetRepo; readonly subject: Subject; readonly onDone: (savedId: string | null) => void }): ReactNode {
  const { state, t } = useShell();
  const [d, setDraft] = useState<Draft>(emptyDraft());
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const images = useImages(props.assets, (f) => { setDraft(f); });
  const set = (patch: Partial<Draft>): void => { setDraft((x) => ({ ...x, ...patch })); };
  const close = (savedId: string | null): void => { images.prune(savedId ? d.pictures.map((p) => p.assetId) : []); props.onDone(savedId); };
  const save = async (): Promise<void> => {
    const q = buildQuestion(d, { id: newQuestionId(), subject: props.subject, gradeBand: state.gradeBand, yes: t("lesson.true"), no: t("lesson.false") });
    if (!q.ok) { setError(q.error); return; }
    setBusy(true);
    const r = await props.repos.questions.putMany([q.value]);
    setBusy(false);
    if (r.ok) close(q.value.id); else setError("invalid");
  };
  return (
    <form className="qe" data-testid="qe-form" onSubmit={(e) => { e.preventDefault(); void save(); }}>
      <div className="cp-toolbar" role="radiogroup" aria-label={t("qedit.kind")}>
        {KINDS.map((k) => <button key={k} type="button" role="radio" aria-checked={d.kind === k} className="cp-button cp-toggle" data-testid={`qe-kind-${k}`} onClick={() => { set({ kind: k }); setError(null); }}>{t(`qedit.kind.${k}`)}</button>)}
      </div>
      <label className="cp-field"><span>{t("qedit.prompt")}</span><textarea className="cp-input qe-text" rows={3} value={d.prompt} maxLength={2000} onChange={(e) => { set({ prompt: e.target.value }); }} data-testid="qe-prompt" /></label>
      {d.kind === "mcq" && <McqFields d={d} set={set} />}
      {d.kind === "truefalse" && <TrueFalseFields d={d} set={set} />}
      {d.kind === "picture" && <PictureFields d={d} set={set} files={images.files} onImage={images.onImage} />}
      <label className="cp-field"><span>{t("qedit.explanation")}</span><textarea className="cp-input qe-text" rows={2} value={d.explanation} maxLength={2000} onChange={(e) => { set({ explanation: e.target.value }); }} /></label>
      {(error ?? images.imageError) && <p className="cr-error" role="alert" data-testid="qe-error">{t(`qedit.error.${error ?? images.imageError ?? "invalid"}`)}</p>}
      <div className="cp-toolbar">
        <button type="submit" className="cp-button cp-button--primary" disabled={busy} data-testid="qe-save">{t("qedit.save")}</button>
        <button type="button" className="cp-button cp-button--quiet" onClick={() => { close(null); }}>{t("roster.cancel")}</button>
      </div>
    </form>
  );
}
