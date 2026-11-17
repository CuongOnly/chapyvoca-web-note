/**
 * @file 05-source/frontend/app-classroom/src/features/lesson-run/options-view.tsx
 * @purpose Thẻ "Cách chơi" trong bảng thiết lập (không chiếu lên): chọn "Quay chọn người → hiện câu hỏi" (mặc định) hoặc "Hỏi trước – gọi tên sau"; bật/tắt pháo hoa khi trả lời đúng
 * @exports LessonOptionsCard
 * @reuses lesson-options, app/shell-context
 * @standards UX-01, WCAG (radiogroup / aria-pressed), MOB (≥ 48 px)
 * @change openspec/changes/add-lesson-pick-first
 */
import type { ReactNode } from "react";
import { useT } from "../../app/shell-context";
import { setLessonOptions, useLessonOptions, type LessonFlow } from "./lesson-options";

const FLOWS: readonly LessonFlow[] = ["pick-first", "ask-first"];

/** Thẻ cách chơi + pháo hoa. */
export function LessonOptionsCard(): ReactNode {
  const t = useT();
  const o = useLessonOptions();
  return (
    <section className="cp-card cp-stack" aria-labelledby="lr-opts-h" data-testid="lesson-options">
      <h2 id="lr-opts-h">{t("lesson.options")}</h2>
      <div className="cp-toolbar" role="radiogroup" aria-label={t("lesson.options")}>
        {FLOWS.map((f) => (
          <button key={f} type="button" role="radio" aria-checked={o.flow === f} className="cp-button cp-toggle" data-testid={`flow-${f}`} onClick={() => { setLessonOptions({ flow: f }); }}>{t(`lesson.flow.${f}`)}</button>
        ))}
      </div>
      <button type="button" className="cp-button cp-toggle" aria-pressed={o.confetti} data-testid="confetti-toggle" onClick={() => { setLessonOptions({ confetti: !o.confetti }); }}>🎉 {t("lesson.confetti")}</button>
    </section>
  );
}
