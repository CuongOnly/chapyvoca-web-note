/**
 * @file 05-source/frontend/app-classroom/src/routes/classroom/stage-area.tsx
 * @purpose The in-page game area (what the class sees, also in presentation mode): waiting screen now, GameHost container later
 * @exports StageArea
 * @reuses shell-context (useT)
 * @standards SEC-03 (only StudentPublic is ever rendered here), BRAND §3 (Chapy greets; motion off in quiet/reduced), ADR-0014
 * @change openspec/changes/single-page-classroom
 */
import { forwardRef, type ReactNode } from "react";
import { useT } from "../../app/shell-context";

/** Game area; `presenting` adds the full-screen styling and the in-area exit button. */
export const StageArea = forwardRef<HTMLElement, { readonly presenting: boolean; readonly onExit: () => void }>(function StageArea(props, ref): ReactNode {
  const t = useT();
  return (
    <section ref={ref} className={`cp-stage-area${props.presenting ? " is-presenting" : ""}`} aria-label={t("classroom.stageLabel")} data-testid="stage-area">
      {props.presenting && (
        <button type="button" className="cp-icon-button cp-stage-area__exit" data-testid="present-exit" onClick={props.onExit} aria-label={t("classroom.exitPresent")}>✕</button>
      )}
      <img className="cp-stage-area__logo" src="/brand/chapyvoca-logo-960.webp" width="960" height="480" alt={`${t("app.name")} — ${t("stage.mascotAlt")}`} decoding="async" />
      <p className="cp-stage-area__waiting" aria-live="polite">{t("classroom.waiting")}</p>
    </section>
  );
});
