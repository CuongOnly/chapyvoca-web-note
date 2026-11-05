/**
 * @file 05-source/frontend/app-classroom/src/routes/console/locale-switch.tsx
 * @purpose Two-button language switch (Tiếng Việt / English); state shown with aria-pressed + underline (never colour only)
 * @exports LocaleSwitch
 * @reuses shell-context, engine-kit LOCALES
 * @standards rule 7, rule 8, MOB-03
 * @change openspec/changes/host-shell
 */
import { LOCALES } from "@classplay/engine-kit";
import type { ReactNode } from "react";
import { useShell } from "../../app/shell-context";

/** Language buttons; each label is written in its own language. */
export function LocaleSwitch(): ReactNode {
  const { state, t, update } = useShell();
  return (
    <div className="cp-toolbar" role="group" aria-label={t("language.label")}>
      {LOCALES.map((locale) => (
        <button
          key={locale}
          type="button"
          lang={locale}
          className="cp-button cp-button--quiet cp-toggle"
          data-testid={`locale-${locale}`}
          aria-pressed={state.locale === locale}
          onClick={() => {
            update({ locale });
          }}
        >
          {t(`language.${locale}`)}
        </button>
      ))}
    </div>
  );
}
