/**
 * @file 05-source/frontend/app-classroom/src/routes/landing/landing-sections.tsx
 * @purpose Phần "Ba bước để bắt đầu" (dải giáo viên ở trang chủ) — các phần landing cũ (hero, FAQ, khối lớp…) đã thay bằng trang chủ sunny (ADR-0015) nên đã gỡ cùng khoá dịch
 * @exports Steps
 * @reuses shell-context (useT)
 * @standards UX-01, MOB-01..05, rule 8
 * @change openspec/changes/add-public-landing (thu gọn ở zh-learning-plus)
 */
import type { ReactNode } from "react";
import { useT } from "../../app/shell-context";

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
