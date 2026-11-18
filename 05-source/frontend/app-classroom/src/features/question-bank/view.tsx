/**
 * @file 05-source/frontend/app-classroom/src/features/question-bank/view.tsx
 * @purpose Thẻ "Câu hỏi" trong bảng thiết lập: số câu đã lưu + danh sách câu đã lưu (mới nhất trước, xoá được), môn mặc định, nhập file (.csv/.xlsx) → xem trước (hợp lệ + lỗi theo dòng/cột) → Lưu/Huỷ, tải file mẫu; ✏️ Soạn câu hỏi thủ công (kể cả Ghép ảnh – từ có tải ảnh)
 * @exports QuestionBankCard
 * @reuses ./model, content (questionTemplateCsv, LIMITS), app/download, shell-context
 * @standards UX-01..03, MOB-01..05, SEC-24 (kiểm tra dung lượng trước khi đọc), rule 7 (lỗi qua khoá i18n)
 * @change openspec/changes/content-import
 */
import type { Subject } from "@classplay/contracts";
import { LIMITS, questionTemplateCsv } from "@classplay/content";
import type { AssetRepo, Repos } from "@classplay/storage";
import { useRef, useState, type ReactNode } from "react";
import { downloadText } from "../../app/download";
import { useShell } from "../../app/shell-context";
import { QuestionList } from "./bank-view";
import { QuestionEditor } from "./editor-view";
import { useQuestionBank, type Preview } from "./model";

const SUBJECTS: readonly Subject[] = ["chinese", "math", "literature", "english", "history", "physics", "chemistry"];
const isSubject = (v: string): v is Subject => SUBJECTS.some((s) => s === v);
const SHOWN_ERRORS = 6;

/** Xem trước một file: số câu hợp lệ, vài lỗi đầu tiên, Lưu / Huỷ. */
function PreviewBox(props: { readonly p: Preview; readonly busy: boolean; readonly onSave: () => void; readonly onCancel: () => void }): ReactNode {
  const { t } = useShell();
  const { p } = props;
  return (
    <div className="qb-preview" data-testid="qb-preview">
      <p className="qb-preview__sum"><strong data-testid="qb-valid">{t("qbank.valid", { n: p.items.length })}</strong>{p.errors.length > 0 ? ` · ${t("qbank.errors", { n: p.errors.length })}` : ""}</p>
      {p.errors.length > 0 && (
        <ul className="qb-preview__errors">
          {p.errors.slice(0, SHOWN_ERRORS).map((e) => <li key={`${String(e.row)}-${e.column ?? ""}`}>{t("qbank.rowError", { row: e.row, column: t(`qbank.col.${e.column ?? "file"}`), problem: t(`qbank.code.${e.code}`) })}</li>)}
        </ul>
      )}
      <div className="cp-toolbar">
        <button type="button" className="cp-button cp-button--primary" data-testid="qb-save" disabled={props.busy || p.items.length === 0} onClick={props.onSave}>{t("qbank.save", { n: p.items.length })}</button>
        <button type="button" className="cp-button cp-button--quiet" onClick={props.onCancel}>{t("roster.cancel")}</button>
      </div>
    </div>
  );
}

/** Thẻ ngân hàng câu hỏi. */
export function QuestionBankCard(props: { readonly repos: Repos; readonly assets: AssetRepo }): ReactNode {
  const { state, t } = useShell();
  const bank = useQuestionBank(props.repos);
  const [subject, setSubject] = useState<Subject>("chinese");
  const [writing, setWriting] = useState(false);
  const input = useRef<HTMLInputElement>(null);
  const onFile = (f: File | undefined): void => {
    if (!f) return;
    if (f.size > LIMITS.maxBytes) { bank.reject("too_large"); return; }
    void bank.importFile(f, { subject, gradeBand: state.gradeBand });
  };
  return (
    <section className="cp-card cp-stack qb-card" aria-labelledby="qb-h">
      <div className="qb-card__head">
        <h2 id="qb-h" className="cr-roster__title">{t("qbank.title")}</h2>
        <span className="qb-count" data-testid="qb-count">{bank.count === null ? "…" : t("qbank.count", { n: bank.count })}</span>
      </div>
      <label className="cp-field"><span>{t("qbank.subject")}</span>
        <select className="cp-select" value={subject} onChange={(e) => { if (isSubject(e.target.value)) setSubject(e.target.value); }}>
          {SUBJECTS.map((s) => <option key={s} value={s}>{t(`subject.${s}`)}</option>)}
        </select>
      </label>
      <div className="qb-actions">
        <button type="button" className="cp-button cp-button--primary qb-write" data-testid="qb-write" aria-expanded={writing} onClick={() => { setWriting((w) => !w); }}>✏️ {t("qedit.open")}</button>
        <button type="button" className="cp-button" data-testid="qb-import" disabled={bank.busy} onClick={() => { input.current?.click(); }}>{bank.busy ? t("qbank.reading") : t("qbank.import")}</button>
        <button type="button" className="cp-button cp-button--quiet" data-testid="qb-template" onClick={() => { downloadText("mau-cau-hoi-chapyvoca.csv", questionTemplateCsv(), "text/csv;charset=utf-8"); }}>{t("qbank.template")}</button>
        <input ref={input} type="file" accept=".csv,.xlsx,text/csv" hidden data-testid="qb-file" onChange={(e) => { onFile(e.target.files?.[0]); if (input.current) input.current.value = ""; }} />
      </div>
      {bank.fileError && <p className="cr-error" role="alert" data-testid="qb-error">{t(`qbank.file.${bank.fileError}`)}</p>}
      {writing && <QuestionEditor repos={props.repos} assets={props.assets} subject={subject} onDone={(savedId) => { setWriting(false); if (savedId) void bank.reload(savedId); }} />}
      {bank.preview && <PreviewBox p={bank.preview} busy={bank.busy} onSave={() => { void bank.save(); }} onCancel={() => { bank.cancel(); }} />}
      <QuestionList items={bank.items} fresh={bank.fresh} onRemove={(id) => { void bank.remove(id); }} />
    </section>
  );
}
