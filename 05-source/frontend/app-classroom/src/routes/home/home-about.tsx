/**
 * @file 05-source/frontend/app-classroom/src/routes/home/home-about.tsx
 * @purpose Khối "Về ChapyVoca" cuối trang chủ: một đoạn giới thiệu thương hiệu (ChapyVoca / Chapy Voca / Chapy tiếng Trung, học tiếng Trung miễn phí, chú capybara Chapy) + Hỏi nhanh 5 câu (<details> — chữ luôn có trong HTML dựng sẵn cho máy tìm kiếm). Cùng nguồn chữ với JSON-LD FAQPage (app/seo.ts) — nội dung hiển thị khớp dữ liệu có cấu trúc
 * @exports HomeAbout, FAQ_IDS
 * @reuses shared/zone-t (useZoneT), home/i18n (vi/en)
 * @standards SEO (nội dung hiển thị = FAQPage), WCAG (details/summary bàn phím), rule 7
 * @change openspec/changes/improve-public-seo
 */
import type { ReactNode } from "react";
import { useZoneT } from "../shared/zone-t";
import en from "./i18n/en.json";
import vi from "./i18n/vi.json";

const CATALOG = { vi, en };

/** Thứ tự câu hỏi (khoá about.q{n} / about.a{n}). */
export const FAQ_IDS = [1, 2, 3, 4, 5] as const;

/** Giới thiệu + Hỏi nhanh. */
export function HomeAbout(): ReactNode {
  const t = useZoneT(CATALOG);
  return (
    <section className="hm-about" aria-labelledby="hm-about-h" data-testid="home-about">
      <div className="hm-about__intro">
        <img className="hm-about__chapy" src="/mascot/chapy/pose-wave.svg" alt={t("about.chapyAlt")} width={120} height={115} loading="lazy" decoding="async" />
        <div>
          <h2 id="hm-about-h" className="hm-title">{t("about.title")}</h2>
          <p className="hm-lead">{t("about.lead")}</p>
        </div>
      </div>
      <h3 className="hm-about__faq-h">{t("about.faqTitle")}</h3>
      <div className="hm-about__faq">
        {FAQ_IDS.map((n) => (
          <details key={n} className="hm-faq" open={n === 1}>
            <summary className="hm-faq__q">{t(`about.q${String(n)}`)}</summary>
            <p className="hm-faq__a">{t(`about.a${String(n)}`)}</p>
          </details>
        ))}
      </div>
    </section>
  );
}
