/**
 * @file 05-source/frontend/app-classroom/src/routes/site/site-footer.tsx
 * @purpose Chân trang: sơ đồ trang theo cột (Trang chủ / Khu trò chơi / Góc học tập) + liên kết + đổi ngôn ngữ + bản quyền
 * @exports SiteFooter
 * @reuses site-nav (NAV_SITEMAP), site-link, site-icons, shared/locale-switch, shell-context
 * @standards SEO (liên kết thật cho máy tìm kiếm), MOB (mục ≥ 48 px), rule 7
 * @change openspec/changes/ui-sunny-shell
 */
import type { ReactNode } from "react";
import { useT } from "../../app/shell-context";
import { LocaleSwitch } from "../shared/locale-switch";
import { Icon } from "./site-icons";
import { SiteLink } from "./site-link";
import { NAV_SITEMAP } from "./site-nav";

/** Chân trang công khai. */
export function SiteFooter(): ReactNode {
  const t = useT();
  return (
    <footer className="sf">
      <div className="sf-inner">
        <h2 className="sf-title">{t("site.nav.sitemap")}</h2>
        <div className="sf-cols">
          {NAV_SITEMAP.map((col) => (
            <section key={col.key} className="sf-col" aria-label={t(col.key)}>
              <h3 className="sf-col__h">{t(col.key)}</h3>
              <ul className="sf-list">
                {col.items.map((i) => <li key={i.href}><SiteLink href={i.href} className="sf-link"><Icon name={i.icon} size={18} />{t(i.key)}</SiteLink></li>)}
              </ul>
            </section>
          ))}
          <section className="sf-col" aria-label={t("site.footer.more")}>
            <h3 className="sf-col__h">{t("site.footer.more")}</h3>
            <ul className="sf-list">
              <li><SiteLink href="/so-do-trang" className="sf-link"><Icon name="map" size={18} />{t("site.nav.sitemap")}</SiteLink></li>
              <li><SiteLink href="/lop-hoc" className="sf-link"><Icon name="class" size={18} />{t("site.footer.teachers")}</SiteLink></li>
            </ul>
            <LocaleSwitch />
          </section>
        </div>
        <p className="sf-copy">{t("site.footer.copy", { year: 2026 })}</p>
      </div>
    </footer>
  );
}
