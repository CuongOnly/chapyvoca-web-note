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
import { pickOptions, type PickOption } from "./answer-pick";
import type { LessonRun, LessonSnapshot, QuestionSnap } from "./model";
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

/** Phương án: nút bấm khi đang chấm (chế độ quay chọn người → câu hỏi), chữ tĩnh khi không. */
function Options(props: { readonly options: readonly PickOption[]; readonly onPick: ((id: string) => void) | null }): ReactNode {
  const { t } = useShell();
  const label = (o: PickOption): ReactNode => (o.text ? <RichText value={o.text} /> : t(o.id === "true" ? "lesson.true" : "lesson.false"));
  return (
    <ol className={props.onPick ? "lq-card__options is-pickable" : "lq-card__options"}>
      {props.options.map((o, i) => {
        const inner = <><span className="lq-card__letter">{String.fromCharCode(LETTER_A + i)}</span><span className="lq-card__text">{label(o)}</span></>;
        const pick = props.onPick;
        return <li key={o.id}>{pick ? <button type="button" className="lq-card__pick" data-testid={`pick-option-${o.id}`} onClick={() => { pick(o.id); }}>{inner}</button> : inner}</li>;
      })}
    </ol>
  );
}

/** Dòng kết quả sau khi học sinh bấm đáp án (lời lẽ tích cực, rule 6). */
function Verdict(props: { readonly picked: LessonSnapshot["picked"] }): ReactNode {
  const { t } = useShell();
  if (!props.picked) return null;
  return <p className={props.picked.correct ? "lq-card__verdict is-ok" : "lq-card__verdict is-miss"} role="status" data-testid="answer-verdict">{t(props.picked.correct ? "lesson.pickRight" : "lesson.pickWrong")}</p>;
}

/** Hàm bấm đáp án khi được phép (đang chấm, chưa bấm, câu có lựa chọn); null = chỉ hiển thị. */
function pickHandler(run: LessonRun | undefined, snap: LessonSnapshot | undefined, count: number): ((id: string) => void) | null {
  if (!run || snap?.phase !== "judging" || snap.picked || count === 0) return null;
  return (id) => { run.answer(id); };
}

/** Thẻ câu hỏi theo trạng thái; `run` + đang chấm → bấm đáp án để tự chấm. */
export function QuestionCard(props: { readonly q: QuestionSnap; readonly run?: LessonRun; readonly snap?: LessonSnapshot }): ReactNode {
  const { t } = useShell();
  const { q, run, snap } = props;
  const box = useFlip(q.view);
  const question = q.question;
  const options = pickOptions(question);
  const canPick = pickHandler(run, snap, options.length);
  const who = canPick ? (snap?.student?.displayName ?? null) : null;
  return (
    <section ref={box} className={`lq-card is-${q.view}`} aria-live="polite" data-testid="question-card" data-view={q.view}>
      <p className="lq-card__count">{t("lesson.questionOf", { index: q.index, total: q.total })}</p>
      {who && <p className="lq-card__who" data-testid="answering">{t("lesson.answering", { name: who })}</p>}
      <p className="lq-card__prompt"><RichText value={question.prompt} /></p>
      {q.view === "full" && <FullBody q={question} options={options} canPick={canPick} />}
      {q.view === "answer" && <AnswerBlock q={question} picked={snap?.picked ?? null} />}
    </section>
  );
}

/** Câu hỏi đang chiếm màn: phương án (bấm được khi đang chấm) + lời nhắc. */
function FullBody({ q, options, canPick }: { readonly q: Question; readonly options: readonly PickOption[]; readonly canPick: ((id: string) => void) | null }): ReactNode {
  const { t } = useShell();
  return (
    <>
      {(q.kind === "mcq" || canPick) && <Options options={options} onPick={canPick} />}
      <p className="lq-card__hint">{t(canPick ? "lesson.pickHint" : "lesson.questionHint")}</p>
    </>
  );
}

/** Sau khi chấm: kết quả bấm (nếu có) + đáp án + giải thích (bỏ "—" khi không có giải thích riêng). */
function AnswerBlock({ q, picked }: { readonly q: Question; readonly picked: LessonSnapshot["picked"] }): ReactNode {
  const { t } = useShell();
  return (
    <div className="lq-card__answer" data-testid="question-answer">
      <Verdict picked={picked} />
      <p><strong>✓ {t("lesson.answer")}: </strong><Answer q={q} /></p>
      {q.explanation.text !== "—" && <p className="lq-card__why"><RichText value={q.explanation} /></p>}
    </div>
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
