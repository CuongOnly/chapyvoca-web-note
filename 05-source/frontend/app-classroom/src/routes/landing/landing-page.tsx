/**
 * @file 05-source/frontend/app-classroom/src/routes/landing/landing-page.tsx
 * @purpose Public landing at `/` (ADR-0014): header, sections, footer; prerendered at build, reveal-on-scroll after hydration
 * @exports LandingPage
 * @reuses landing-sections, use-reveal, console/locale-switch, shell-context
 * @standards SEO (one h1, real HTML), MOB-01..05, MOTION-MEDIA §1 rung 0, rule 8
 * @change openspec/changes/add-public-landing
 */
import { useRef, type ReactNode } from "react";
import { useT } from "../../app/shell-context";
import { LocaleSwitch } from "../console/locale-switch";
import { ClosingCta, Faq, Games, Grades, Hero, Promises, Steps } from "./landing-sections";
import { useReveal } from "./use-reveal";
import "./landing.css";

/** Landing page. */
export function LandingPage(): ReactNode {
  const t = useT();
  const root = useRef<HTMLDivElement>(null);
  useReveal(root);
  return (
    <div className="lp" ref={root} data-testid="landing-ready">
      <header className="lp-header">
        <a href="/" className="lp-brand" aria-label={t("app.name")}>
          <img src="/brand/chapyvoca-logo-480.webp" width="192" height="96" alt={t("app.name")} decoding="async" />
        </a>
        <nav className="cp-toolbar lp-nav">
          <LocaleSwitch />
          <a className="cp-button cp-button--primary lp-nav__cta" href="/lop-hoc">{t("landing.nav.start")}</a>
        </nav>
      </header>
      <main>
        <Hero />
        <Steps />
        <Games />
        <Promises />
        <Grades />
        <Faq />
        <ClosingCta />
      </main>
      <footer className="lp-footer cp-muted">{t("landing.footer")}</footer>
    </div>
  );
}
