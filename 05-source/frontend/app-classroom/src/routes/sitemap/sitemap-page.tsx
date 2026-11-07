/**
 * @file 05-source/frontend/app-classroom/src/routes/sitemap/sitemap-page.tsx
 * @purpose Trang "Sơ đồ trang" (/so-do-trang): mọi trang công khai theo nhóm, dạng thẻ có biểu tượng — cùng nguồn với chân trang (site-nav)
 * @exports SitemapPage
 * @reuses site/site-layout, site/site-nav (NAV_SITEMAP), site/site-link, site/site-icons, shell-context
 * @standards SEO, MOB, rule 7
 * @change openspec/changes/ui-sunny-shell
 */
import type { ReactNode } from "react";
import { useT } from "../../app/shell-context";
import { Icon } from "../site/site-icons";
import { SiteLayout } from "../site/site-layout";
import { SiteLink } from "../site/site-link";
import { NAV_SITEMAP } from "../site/site-nav";
import "../home/home.css";

/** Sơ đồ trang. */
export function SitemapPage(): ReactNode {
  const t = useT();
  return (
    <SiteLayout testId="sitemap-ready">
      <div className="hm-hello"><h1 className="hm-h1">{t("site.nav.sitemap")}</h1><p className="hm-lead">{t("site.sitemap.lead")}</p></div>
      <div className="hm-sitemap">
        {NAV_SITEMAP.map((col) => (
          <section key={col.key} className="hm-card" aria-labelledby={`sm-${col.key}`}>
            <h2 id={`sm-${col.key}`} className="hm-title">{t(col.key)}</h2>
            <ul className="hm-sitemap__list">
              {col.items.map((i) => <li key={i.href}><SiteLink href={i.href} className="hm-sitemap__link"><Icon name={i.icon} />{t(i.key)}</SiteLink></li>)}
            </ul>
          </section>
        ))}
      </div>
    </SiteLayout>
  );
}
