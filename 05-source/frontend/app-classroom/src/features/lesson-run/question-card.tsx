/**
 * @file 05-source/frontend/app-classroom/src/features/lesson-run/question-card.tsx
 * @purpose Thẻ câu hỏi trên màn chiếu: toàn màn (cả lớp cùng đọc, phương án A–D) → thu gọn về góc trái dưới bằng FLIP (chỉ transform) → hiện đáp án + giải thích sau khi chấm; nút "Câu hỏi tiếp"
 * @exports QuestionCard, NextQuestionButton
 * @reuses ./model (LessonRun, QuestionSnap), ./rich-text (KaTeX), engine-kit (animate, createScope), shell-context
 * @standards UX-01..03, rule 8 (✓ + chữ cho đáp án, không chỉ màu), rule 7, PERFORMANCE §4 (FLIP transform), MOB-01
 * @change openspec/changes/lesson-questions
 */
import type { Question } from "@classplay/contracts";
import { animate, createScope } from "@classplay/engine-kit";
import { useLayoutEffect, useRef, type ReactNode } from "react";
import { useShell } from "../../app/shell-context";
import type { LessonRun, QuestionSnap } from "./model";
import { RichText } from "./rich-text";

const LETTER_A = 65;
const FLIP_MS = 480;

/** Câu trả lời đúng (phương án trắc nghiệm hiển thị kèm công thức nếu có). */
function Answer(props: { readonly q: Question }): ReactNode {
  const { t } = useShell();
  const { q } = props;
  if (q.kind === "mcq") return <>{q.options.filter((o) => q.correctOptionIds.includes(o.id)).map((o) => <span key={o.id} className="lq-card__opt">{o.id.toUpperCase()}. <RichText value={o.text} /></span>)}</>;
  if (q.kind === "truefalse") return <>{t(q.answer ? "lesson.true" : "lesson.false")}</>;
  return <>{q.kind === "short" ? (q.accepted.at(0) ?? "") : ""}</>;
}

/** FLIP: đo vị trí trước khi đổi kiểu, rồi trượt từ đó về vị trí mới (transform). */
function useFlip(view: QuestionSnap["view"] | null) {
  const box = useRef<HTMLElement>(null);
  const before = useRef<DOMRect | null>(null);
  if (box.current) before.current = box.current.getBoundingClientRect(); // chụp lúc render, trước khi DOM đổi
  useLayoutEffect(() => {
    const el = box.current;
    const first = before.current;
    if (!el || !first || first.width === 0) return undefined;
    const last = el.getBoundingClientRect();
    if (last.width === 0) return undefined;
    const scope = createScope();
    const from = `translate(${String(first.left - last.left)}px, ${String(first.top - last.top)}px) scale(${String(first.width / last.width)}, ${String(first.height / last.height)})`;
    void animate(el, [{ transform: from, transformOrigin: "0 0" }, { transform: "none", transformOrigin: "0 0" }], { duration: FLIP_MS }, scope);
    return () => { scope.dispose(); };
  }, [view]);
  return box;
}

/** Thẻ câu hỏi theo trạng thái. */
export function QuestionCard(props: { readonly q: QuestionSnap }): ReactNode {
  const { t } = useShell();
  const { q } = props;
  const box = useFlip(q.view);
  const question = q.question;
  return (
    <section ref={box} className={`lq-card is-${q.view}`} aria-live="polite" data-testid="question-card" data-view={q.view}>
      <p className="lq-card__count">{t("lesson.questionOf", { index: q.index, total: q.total })}</p>
      <p className="lq-card__prompt"><RichText value={question.prompt} /></p>
      {q.view === "full" && question.kind === "mcq" && (
        <ol className="lq-card__options">
          {question.options.map((o, i) => <li key={o.id}><span className="lq-card__letter">{String.fromCharCode(LETTER_A + i)}</span><RichText value={o.text} /></li>)}
        </ol>
      )}
      {q.view === "full" && <p className="lq-card__hint">{t("lesson.questionHint")}</p>}
      {q.view === "answer" && (
        <div className="lq-card__answer" data-testid="question-answer">
          <p><strong>✓ {t("lesson.answer")}: </strong><Answer q={question} /></p>
          <p className="lq-card__why"><RichText value={question.explanation} /></p>
        </div>
      )}
    </section>
  );
}

/** Nút "Câu hỏi tiếp" (khi còn câu, không đang chấm, câu hỏi không chiếm màn). */
export function NextQuestionButton(props: { readonly run: LessonRun; readonly left: number }): ReactNode {
  const { t } = useShell();
  return (
    <button type="button" className="cp-button cp-button--accent lq-next" data-testid="next-question" onClick={() => { props.run.nextQuestion(); }}>
      {t("lesson.nextQuestion", { n: props.left })}
    </button>
  );
}
