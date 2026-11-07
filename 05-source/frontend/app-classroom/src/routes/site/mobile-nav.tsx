/**
 * @file 05-source/frontend/app-classroom/src/routes/site/mobile-nav.tsx
 * @purpose Điều hướng cho màn nhỏ: thanh dưới điện thoại (4 mục + nút tròn cam ở giữa = Ôn tập, chừa vùng an toàn) và thanh biểu tượng bên trái máy tính bảng; CSS quyết định cái nào hiện
 * @exports BottomNav, SideRail
 * @reuses site-nav (NAV_MOBILE, NAV_MAIN, NAV_GAMES), site-link, site-icons, shell-context
 * @standards MOB-01..12 (vùng ngón cái, ≥ 48 px, safe-area), rule 8 (biểu tượng luôn kèm chữ)
 * @change openspec/changes/ui-sunny-shell
 */
import type { ReactNode } from "react";
import { useT } from "../../app/shell-context";
import { Icon } from "./site-icons";
import { SiteLink } from "./site-link";
import { NAV_GAMES, NAV_MAIN, NAV_MOBILE, type NavItem } from "./site-nav";

/** Một mục có biểu tượng + chữ ngắn. */
function Tab({ item, className }: { readonly item: NavItem; readonly className: string }): ReactNode {
  const t = useT();
  return <SiteLink href={item.href} className={className}><Icon name={item.icon} /><span>{t(item.key)}</span></SiteLink>;
}

/** Thanh dưới (điện thoại). */
export function BottomNav(): ReactNode {
  const t = useT();
  return (
    <nav className="bn" aria-label={t("site.nav.label")}>
      {NAV_MOBILE.left.map((i) => <Tab key={i.href} item={i} className="bn-tab" />)}
      <SiteLink href={NAV_MOBILE.center.href} className="bn-fab" label={t(NAV_MOBILE.center.key)}><Icon name={NAV_MOBILE.center.icon} size={30} /></SiteLink>
      {NAV_MOBILE.right.map((i) => <Tab key={i.href} item={i} className="bn-tab" />)}
    </nav>
  );
}

/** Thanh trái (máy tính bảng). */
export function SideRail(): ReactNode {
  const t = useT();
  const items = [...NAV_MAIN.filter((n) => n.href !== "/tro-choi"), ...NAV_GAMES];
  return (
    <nav className="sr" aria-label={t("site.nav.label")}>
      {items.map((i) => <Tab key={i.href} item={i} className="sr-tab" />)}
    </nav>
  );
}
