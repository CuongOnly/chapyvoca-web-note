/**
 * @file 05-source/frontend/app-classroom/src/routes/classroom/classroom-page.tsx
 * @purpose Trang lớp học một trang (ADR-0014): thanh trên + vùng game trong trang + bảng thiết lập; "Trình chiếu" = toàn màn hình ngay trong tab
 * @exports ClassroomPage
 * @reuses stage-area, setup-panel, presentation, shared/locale-switch, shell-context
 * @standards UX-01..03, MOB-01..05, SEC-03, ADR-0014
 * @change openspec/changes/single-page-classroom
 */
import { useRef, type ReactNode } from "react";
import { useT } from "../../app/shell-context";
import { LocaleSwitch } from "../shared/locale-switch";
import "./classroom.css";
import { usePresentation } from "./presentation";
import { SetupPanel } from "./setup-panel";
import { StageArea } from "./stage-area";

/** Trang lớp học. */
export function ClassroomPage(): ReactNode {
  const t = useT();
  const area = useRef<HTMLElement>(null);
  const { active, toggle } = usePresentation(area);
  return (
    <div className="cr" data-testid="classroom-ready">
      <header className="cr-bar">
        <a href="/" className="lp-brand" aria-label={t("app.name")}>
          <img src="/brand/chapyvoca-logo-480.webp" width="192" height="96" alt={t("app.name")} decoding="async" />
        </a>
        <span className="cp-spacer" />
        <LocaleSwitch />
        <button type="button" className="cp-button cp-button--primary" data-testid="present-toggle" aria-pressed={active}
          aria-keyshortcuts="F" title={t("classroom.presentHint")} onClick={toggle}>
          {active ? t("classroom.exitPresent") : t("classroom.present")}
        </button>
      </header>
      <main className="cr-main">
        <StageArea ref={area} presenting={active} onExit={toggle} />
        <SetupPanel />
      </main>
    </div>
  );
}
