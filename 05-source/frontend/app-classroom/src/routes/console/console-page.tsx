/**
 * @file 05-source/frontend/app-classroom/src/routes/console/console-page.tsx
 * @purpose Teacher Console (F0): language, grade-band theme, dark scheme, quiet mode, open the Stage window
 * @exports ConsolePage
 * @reuses shell-context, ui THEME_IDS, locale-switch
 * @standards UX-01..03, MOB-01..05, rule 8
 * @change openspec/changes/host-shell
 */
import type { GradeBand } from "@classplay/contracts";
import { THEME_IDS } from "@classplay/ui";
import type { ReactNode } from "react";
import { useShell } from "../../app/shell-context";
import { LocaleSwitch } from "./locale-switch";

const isBand = (v: string): v is GradeBand => THEME_IDS.some((id) => id === v);

/** Opens (or focuses) the single Stage window. */
function openStage(): void {
  window.open("/stage", "classplay-stage", "popup,width=1280,height=720")?.focus();
}

/** Theme select + dark scheme + quiet toggles. */
function DisplayCard(): ReactNode {
  const { state, t, update } = useShell();
  return (
    <section className="cp-card cp-stack" aria-labelledby="display-h">
      <h2 id="display-h">{t("console.display")}</h2>
      <label className="cp-field">
        <span>{t("console.theme")}</span>
        <select
          className="cp-select"
          data-testid="theme-select"
          value={state.gradeBand}
          onChange={(e) => { if (isBand(e.target.value)) update({ gradeBand: e.target.value }); }}
        >
          {THEME_IDS.map((id) => <option key={id} value={id}>{t(`theme.${id}`)}</option>)}
        </select>
      </label>
      <div className="cp-toolbar">
        <button className="cp-button cp-toggle" type="button" data-testid="scheme-toggle" aria-pressed={state.scheme === "dark"}
          onClick={() => { update({ scheme: state.scheme === "dark" ? "light" : "dark" }); }}>
          {t("console.darkScheme")}
        </button>
        <button className="cp-button cp-toggle" type="button" data-testid="quiet-toggle" aria-pressed={state.quiet}
          onClick={() => { update({ quiet: !state.quiet }); }}>
          {t("console.quiet")}
        </button>
      </div>
    </section>
  );
}

/** Console page. */
export function ConsolePage(): ReactNode {
  const { t } = useShell();
  return (
    <main className="cp-page cp-stack" data-testid="console-ready">
      <header className="cp-toolbar">
        <h1>{t("console.title")}</h1>
        <span className="cp-spacer" />
        <LocaleSwitch />
      </header>
      <section className="cp-card cp-stack">
        <button className="cp-button cp-button--primary cp-button--block" type="button" data-testid="open-stage" onClick={openStage}>
          {t("console.openStage")}
        </button>
        <p className="cp-muted">{t("console.stageHint")}</p>
      </section>
      <DisplayCard />
    </main>
  );
}
