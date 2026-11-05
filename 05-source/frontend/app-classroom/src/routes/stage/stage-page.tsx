/**
 * @file 05-source/frontend/app-classroom/src/routes/stage/stage-page.tsx
 * @purpose Projector Stage (F0): Chapy greets the class and waits; follows the Console's language/theme over the stage channel
 * @exports StagePage
 * @reuses shell-context
 * @standards SEC-03 (Stage gets StudentPublic only), BRAND §3 (mascot rules), DESIGN-SYSTEM §2 (projection sizes)
 * @change openspec/changes/host-shell
 */
import type { ReactNode } from "react";
import { useT } from "../../app/shell-context";

/** Stage waiting screen. */
export function StagePage(): ReactNode {
  const t = useT();
  return (
    <main className="cp-stage" data-testid="stage-ready">
      {/* The logo already shows Chapy (BRAND §3: one greeting, no duplicate mascot). */}
      <img className="cp-stage__logo" src="/brand/chapyvoca-logo-960.webp" width="960" height="480" alt={`${t("app.name")} — ${t("stage.mascotAlt")}`} />
      <p className="cp-stage__waiting" data-testid="stage-waiting" aria-live="polite">{t("stage.waiting")}</p>
    </main>
  );
}
