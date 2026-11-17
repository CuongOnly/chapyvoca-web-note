/**
 * @file 05-source/frontend/app-classroom/src/features/lesson-run/view.tsx
 * @purpose Trên màn chiếu: câu hỏi (to → góc → đáp án) + nút câu tiếp, thanh chấm (2 nút lớn + vạch đếm ngược 10 s) khi đang chấm, bảng điểm tổ (chấm màu + tên + số; số nảy, "+10" bay lên); gắn phím bút trình chiếu
 * @exports LessonOverlay
 * @reuses ./model, ./keys, engine-kit (presets.pop, createScope), domain (POINTS), shell-context
 * @standards UX-01..03, UX-06 (chữ tích cực), rule 8 (màu kèm chữ; giảm chuyển động = đổi số tĩnh), PERFORMANCE §4 (chỉ transform/opacity), MOB-01 (nút ≥ 56 px)
 * @change openspec/changes/lesson-questions
 */
import { POINTS } from "@classplay/domain";
import { createScope, presets } from "@classplay/engine-kit";
import { useEffect, useRef, useSyncExternalStore, type ReactNode } from "react";
import { useShell, useT } from "../../app/shell-context";
import { bindJudgeKeys } from "./keys";
import { useLessonOptions } from "./lesson-options";
import type { LessonRun, LessonSnapshot } from "./model";
import { NextQuestionButton, QuestionCard } from "./question-card";

/** Thanh chấm cho học sinh vừa được gọi. */
function JudgeBar(props: { readonly run: LessonRun; readonly snap: LessonSnapshot }): ReactNode {
  const t = useT();
  const { run, snap } = props;
  if (snap.phase !== "judging" || !snap.student) return null;
  return (
    <div className="lr-judge" role="group" aria-label={t("lesson.judging", { name: snap.student.displayName })} data-testid="judge-bar">
      {snap.question?.view !== "full" && <span className="lr-judge__timer" aria-hidden="true" key={snap.student.id} />}
      <button type="button" className="cp-button cp-button--primary lr-judge__btn" data-testid="judge-correct" onClick={() => { run.send({ type: "CORRECT" }); }}>
        {t("lesson.correct", { n: POINTS.correct })}
      </button>
      <button type="button" className="cp-button lr-judge__btn" data-testid="judge-thanks" onClick={() => { run.send({ type: "PARTICIPATED" }); }}>
        {t("lesson.thanks", { n: POINTS.participated })}
      </button>
      {snap.question?.view !== "full" && <span className="lr-judge__hint">{t("lesson.judgeHint")}</span>}
    </div>
  );
}

/** Bảng điểm tổ; số nảy + "+n" bay lên ở tổ vừa được cộng. */
function Scoreboard(props: { readonly snap: LessonSnapshot }): ReactNode {
  const t = useT();
  const { teams, last } = props.snap;
  const box = useRef<HTMLUListElement>(null);
  useEffect(() => {
    if (!last || !box.current) return undefined;
    const chip = box.current.querySelector(`[data-team="${CSS.escape(last.teamId)}"] .lr-score__num`);
    const scope = createScope();
    if (chip) void presets.pop(chip, scope);
    return () => { scope.dispose(); };
  }, [last]);
  if (teams.length === 0) return null;
  return (
    <ul className="lr-score" ref={box} aria-label={t("lesson.scoreboard")} data-testid="scoreboard">
      {teams.map(({ team, points }) => (
        <li key={team.id} className={`lr-score__chip lr-team--${team.colorToken}`} data-team={team.id} data-testid={`score-${team.id}`}>
          <span className="lr-score__name">{team.name}</span>
          <span className="lr-score__num cp-num" aria-label={t("lesson.points", { n: points })}>{points}</span>
          {last?.teamId === team.id && <span className="lr-score__plus" key={last.n} aria-hidden="true">+{last.points}</span>}
        </li>
      ))}
    </ul>
  );
}

/** Trả lời đúng → pháo hoa (cài đặt bật, không ở chế độ im lặng; giảm chuyển động / máy yếu: celebrate tự bỏ hạt). Chunk pháo nạp lười. */
function useConfetti(verdict: LessonSnapshot["verdict"]): void {
  const { state } = useShell();
  const { confetti } = useLessonOptions();
  useEffect(() => {
    if (!verdict?.correct || !confetti || state.quiet) return;
    void import("../delight/celebrate").then((m) => { m.celebrate("game"); }, () => undefined);
  }, [verdict, confetti, state.quiet]);
}

/** Lớp phủ lượt học trong vùng trình chiếu. */
export function LessonOverlay(props: { readonly run: LessonRun }): ReactNode {
  const { run } = props;
  const snap = useSyncExternalStore((l) => run.subscribe(l), () => run.getSnapshot());
  useEffect(() => bindJudgeKeys(window, run), [run]);
  useConfetti(snap.verdict);
  return (
    <div className="lr-overlay">
      <Scoreboard snap={snap} />
      {snap.question && <QuestionCard q={snap.question} run={run} snap={snap} />}
      {snap.questionsLeft > 0 && snap.phase === "idle" && snap.question?.view !== "full" && <NextQuestionButton run={run} left={snap.questionsLeft} />}
      <JudgeBar run={run} snap={snap} />
    </div>
  );
}
