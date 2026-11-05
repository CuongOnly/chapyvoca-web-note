/**
 * @file 05-source/frontend/app-classroom/src/routes/landing/landing-sections.tsx
 * @purpose Landing sections (hero, steps, games, promises, grades, FAQ, closing CTA) rendered from i18n keys only
 * @exports Hero, Steps, Games, Promises, Grades, Faq, ClosingCta
 * @reuses shell-context (useT), ui THEME_IDS
 * @standards UX-01, MOB-01..05, rule 8 (state never colour-only), SEO (one h1)
 * @change openspec/changes/add-public-landing
 */
import { THEME_IDS } from "@classplay/ui";
import type { ReactNode } from "react";
import { useT } from "../../app/shell-context";

const APP = "/lop-hoc";

/** Hero: eyebrow, the only h1, lead, two CTAs, Chapy. */
export function Hero(): ReactNode {
  const t = useT();
  return (
    <section className="lp-hero" aria-labelledby="lp-title">
      <div className="lp-hero__text">
        <p className="lp-eyebrow lp-in">{t("landing.hero.eyebrow")}</p>
        <h1 id="lp-title" className="lp-hero__title lp-in">{t("landing.hero.title")}</h1>
        <p className="lp-hero__lead lp-in">{t("landing.hero.lead")}</p>
        <div className="cp-toolbar lp-in">
          <a className="cp-button cp-button--primary lp-cta" href={APP} data-testid="cta-start">{t("landing.hero.cta")}</a>
          <a className="cp-button cp-button--quiet" href="#lp-steps">{t("landing.hero.secondary")}</a>
        </div>
      </div>
      <picture className="lp-hero__art">
        <img src="/brand/chapy-256.webp" srcSet="/brand/chapy-256.webp 256w, /brand/chapy-512.webp 512w" sizes="(min-width: 900px) 420px, 60vw"
          width="512" height="512" alt={t("stage.mascotAlt")} fetchPriority="high" decoding="async" />
      </picture>
    </section>
  );
}

const STEPS = ["s1", "s2", "s3"] as const;

/** Three numbered steps. */
export function Steps(): ReactNode {
  const t = useT();
  return (
    <section id="lp-steps" className="lp-section" aria-labelledby="lp-steps-h">
      <h2 id="lp-steps-h" data-reveal>{t("landing.steps.title")}</h2>
      <ol className="lp-grid lp-grid--3">
        {STEPS.map((s, i) => (
          <li key={s} className="cp-card lp-step" data-reveal data-step={String(i + 1)}>
            <span className="lp-step__num" aria-hidden="true">{i + 1}</span>
            <h3>{t(`landing.steps.${s}.title`)}</h3>
            <p className="cp-muted">{t(`landing.steps.${s}.body`)}</p>
          </li>
        ))}
      </ol>
    </section>
  );
}

const GAMES = [["wheel", "🎡"], ["spotlight", "🔦"], ["match", "⚗️"]] as const;

/** Game gallery (honest "coming soon" badges until each game ships). */
export function Games(): ReactNode {
  const t = useT();
  return (
    <section className="lp-section" aria-labelledby="lp-games-h">
      <h2 id="lp-games-h" data-reveal>{t("landing.games.title")}</h2>
      <ul className="lp-grid lp-grid--3">
        {GAMES.map(([g, icon]) => (
          <li key={g} className="cp-card lp-game" data-reveal>
            <span className="lp-game__icon" aria-hidden="true">{icon}</span>
            <h3>{t(`landing.games.${g}.title`)}</h3>
            <p className="cp-muted">{t(`landing.games.${g}.body`)}</p>
            <span className="lp-badge">{t("landing.games.soon")}</span>
          </li>
        ))}
      </ul>
    </section>
  );
}

const PROMISES = [["fair", "⚖️"], ["positive", "🌱"], ["offline", "📴"], ["noAccounts", "👀"], ["fast", "⚡"], ["bilingual", "🌏"]] as const;

/** Six product promises. */
export function Promises(): ReactNode {
  const t = useT();
  return (
    <section className="lp-section" aria-labelledby="lp-promises-h">
      <h2 id="lp-promises-h" data-reveal>{t("landing.promises.title")}</h2>
      <ul className="lp-grid lp-grid--3">
        {PROMISES.map(([k, icon]) => (
          <li key={k} className="lp-promise" data-reveal>
            <span className="lp-promise__icon" aria-hidden="true">{icon}</span>
            <div>
              <h3>{t(`landing.promises.${k}.title`)}</h3>
              <p className="cp-muted">{t(`landing.promises.${k}.body`)}</p>
            </div>
          </li>
        ))}
      </ul>
    </section>
  );
}

/** Grade-band chips, each painted in its own theme. */
export function Grades(): ReactNode {
  const t = useT();
  return (
    <section className="lp-section" aria-labelledby="lp-grades-h">
      <h2 id="lp-grades-h" data-reveal>{t("landing.grades.title")}</h2>
      <ul className="lp-grades" data-reveal>
        {THEME_IDS.map((id) => <li key={id} data-theme={id} className="lp-grade">{t(`theme.${id}`)}</li>)}
      </ul>
    </section>
  );
}

const FAQ = ["1", "2", "3", "4"] as const;

/** FAQ with native <details> (keyboard and screen-reader friendly, zero JS). */
export function Faq(): ReactNode {
  const t = useT();
  return (
    <section className="lp-section lp-faq" aria-labelledby="lp-faq-h">
      <h2 id="lp-faq-h" data-reveal>{t("landing.faq.title")}</h2>
      {FAQ.map((n) => (
        <details key={n} className="cp-card lp-faq__item" data-reveal>
          <summary>{t(`landing.faq.q${n}`)}</summary>
          <p className="cp-muted">{t(`landing.faq.a${n}`)}</p>
        </details>
      ))}
    </section>
  );
}

/** Closing call to action. */
export function ClosingCta(): ReactNode {
  const t = useT();
  return (
    <section className="lp-closing" data-reveal>
      <h2>{t("landing.cta.title")}</h2>
      <a className="cp-button cp-button--primary lp-cta" href={APP}>{t("landing.hero.cta")}</a>
    </section>
  );
}
