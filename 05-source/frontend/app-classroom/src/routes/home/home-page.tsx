/**
 * @file 05-source/frontend/app-classroom/src/routes/home/home-page.tsx
 * @purpose Landing: brand, one-line pitch, open Console or Stage; language switch
 * @exports HomePage
 * @reuses shell-context, router, routes/console/locale-switch
 * @standards UX-01, MOB-01..05
 * @change openspec/changes/host-shell
 */
import type { ReactNode } from "react";
import { navigate } from "../../app/router";
import { useT } from "../../app/shell-context";
import { LocaleSwitch } from "../console/locale-switch";

/** Landing page. */
export function HomePage(): ReactNode {
  const t = useT();
  return (
    <main className="cp-page cp-stack" data-testid="home-ready">
      <header className="cp-toolbar">
        <img className="cp-logo" src="/brand/chapyvoca-logo-480.webp" width="240" height="120" alt={t("app.name")} />
        <span className="cp-spacer" />
        <LocaleSwitch />
      </header>
      <section className="cp-card cp-stack">
        <h1>{t("app.tagline")}</h1>
        <p className="cp-muted">{t("home.lead")}</p>
        <div className="cp-toolbar">
          <button className="cp-button cp-button--primary" type="button" onClick={() => { navigate("/console"); }}>
            {t("home.openConsole")}
          </button>
          <button className="cp-button" type="button" onClick={() => { navigate("/stage"); }}>
            {t("home.openStage")}
          </button>
        </div>
      </section>
    </main>
  );
}
