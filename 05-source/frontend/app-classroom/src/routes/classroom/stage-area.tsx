/**
 * @file 05-source/frontend/app-classroom/src/routes/classroom/stage-area.tsx
 * @purpose Vùng game trong trang (thứ cả lớp nhìn thấy, kể cả khi trình chiếu): màn chờ, game đang chạy, lớp phủ lượt học (thanh chấm + điểm tổ)
 * @exports StageArea
 * @reuses shell-context (useT)
 * @standards SEC-03 (chỉ hiển thị StudentPublic), BRAND §3 (Chapy chào lớp; tắt chuyển động khi yên tĩnh/giảm chuyển động), ADR-0014
 * @change openspec/changes/turn-flow
 */
import { forwardRef, type ReactNode, type RefObject } from "react";
import { useT } from "../../app/shell-context";
import { LessonOverlay, type LessonRun } from "../../features/lesson-run";
import type { GameStatus } from "./use-game";

interface Props { readonly presenting: boolean; readonly onExit: () => void; readonly gameBox: RefObject<HTMLDivElement | null>; readonly status: GameStatus; readonly lesson: LessonRun | null }

/** Vùng game; `presenting` bật kiểu toàn màn hình; game được gắn vào `gameBox`, màn chờ hiện khi chưa có game. */
export const StageArea = forwardRef<HTMLElement, Props>(function StageArea(props, ref): ReactNode {
  const t = useT();
  return (
    <section ref={ref} className={`cp-stage-area${props.presenting ? " is-presenting" : ""}`} aria-label={t("classroom.stageLabel")} data-testid="stage-area">
      {props.presenting && (
        <button type="button" className="cp-icon-button cp-stage-area__exit" data-testid="present-exit" onClick={props.onExit} aria-label={t("classroom.exitPresent")}>✕</button>
      )}
      <div ref={props.gameBox} className="cp-stage-area__game" data-testid="game-box" hidden={props.status === "idle"} />
      {props.status === "error" && <p className="cp-stage-area__waiting" role="alert">{t("error.title")}</p>}
      {props.status === "idle" && <WaitingScreen />}
      {props.status === "running" && props.lesson && <LessonOverlay run={props.lesson} />}
    </section>
  );
});

/** Màn chờ: Chapy chào lớp. */
function WaitingScreen(): ReactNode {
  const t = useT();
  return (
    <>
      <img className="cp-stage-area__logo" src="/brand/chapyvoca-logo-960.webp" width="960" height="480" alt={`${t("app.name")} — ${t("stage.mascotAlt")}`} decoding="async" />
      <p className="cp-stage-area__waiting" aria-live="polite">{t("classroom.waiting")}</p>
    </>
  );
}
