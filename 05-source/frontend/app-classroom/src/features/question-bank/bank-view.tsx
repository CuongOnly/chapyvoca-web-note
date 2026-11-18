/**
 * @file 05-source/frontend/app-classroom/src/features/question-bank/bank-view.tsx
 * @purpose "Câu hỏi đã lưu" trong thẻ Câu hỏi: mới nhất trước, câu vừa lưu có nhãn "Mới"; mỗi câu: loại, nội dung (2 dòng), đáp án, số ảnh; xoá 2 bước (bấm lần nữa để xác nhận); 5 câu đầu, "Xem tất cả" mở hết
 * @exports QuestionList
 * @reuses bank-list (answerOf), app/shell-context
 * @standards UX-01 (thấy ngay câu vừa tạo), UX-03 (xoá có xác nhận), MOB (≥ 48 px), WCAG (nút có nhãn, aria-live)
 * @change openspec/changes/fix-classroom-questions
 */
import type { Question } from "@classplay/contracts";
import { useEffect, useState, type ReactNode } from "react";
import { useShell } from "../../app/shell-context";
import { answerOf } from "./bank-list";

const SHOWN = 5;
const CONFIRM_MS = 4000;

/** Nút xoá 2 bước: bấm lần đầu → "Bấm lần nữa để xoá" (tự huỷ sau 4 s). */
function RemoveButton(props: { readonly onRemove: () => void }): ReactNode {
  const { t } = useShell();
  const [confirm, setConfirm] = useState(false);
  useEffect(() => {
    if (!confirm) return undefined;
    const id = setTimeout(() => { setConfirm(false); }, CONFIRM_MS);
    return () => { clearTimeout(id); };
  }, [confirm]);
  const label = confirm ? t("qbank.removeConfirm") : t("qbank.remove");
  return (
    <button type="button" className={confirm ? "qb-remove is-confirm" : "qb-remove"} data-testid="qb-remove" aria-label={label} onClick={() => { if (confirm) props.onRemove(); else setConfirm(true); }}>
      {confirm ? label : <span aria-hidden="true">🗑</span>}
    </button>
  );
}

/** Một câu trong danh sách. */
function Item(props: { readonly q: Question; readonly isNew: boolean; readonly onRemove: (id: string) => void }): ReactNode {
  const { t } = useShell();
  const { q } = props;
  const a = answerOf(q);
  const answer = a.kind === "bool" ? t(a.value ? "lesson.true" : "lesson.false") : a.text;
  const pics = q.media?.length ?? 0;
  return (
    <li className={props.isNew ? "qb-item is-new" : "qb-item"} data-testid="qb-item">
      <div className="qb-item__head">
        <span className={`qb-kind qb-kind--${q.kind}`}>{t(`qbank.kind.${q.kind}`)}</span>
        {props.isNew && <span className="qb-new">{t("qbank.new")}</span>}
        {pics > 0 && <span className="qb-pics">🖼️ {t("qbank.images", { n: pics })}</span>}
      </div>
      <p className="qb-item__prompt">{q.prompt.text}</p>
      {answer && <p className="qb-item__answer"><span aria-hidden="true">✓ </span><span className="cp-visually-hidden">{t("qbank.answer")}: </span>{answer}</p>}
      <RemoveButton onRemove={() => { props.onRemove(q.id); }} />
    </li>
  );
}

/** Danh sách câu đã lưu. */
export function QuestionList(props: { readonly items: readonly Question[] | null; readonly fresh: ReadonlySet<string>; readonly onRemove: (id: string) => void }): ReactNode {
  const { t } = useShell();
  const [all, setAll] = useState(false);
  const items = props.items;
  if (items === null) return null;
  if (items.length === 0) return <p className="qb-empty" data-testid="qb-empty">{t("qbank.empty")}</p>;
  const shown = all ? items : items.slice(0, SHOWN);
  return (
    <div className="qb-bank">
      <h3 className="qb-bank__title">{t("qbank.listTitle")}</h3>
      <ol className="qb-list" data-testid="qb-list" aria-live="polite">
        {shown.map((q) => <Item key={q.id} q={q} isNew={props.fresh.has(q.id)} onRemove={props.onRemove} />)}
      </ol>
      {items.length > SHOWN && (
        <button type="button" className="cp-button cp-button--quiet qb-more" aria-expanded={all} onClick={() => { setAll((v) => !v); }}>
          {all ? t("qbank.less") : t("qbank.more", { n: items.length })}
        </button>
      )}
    </div>
  );
}
