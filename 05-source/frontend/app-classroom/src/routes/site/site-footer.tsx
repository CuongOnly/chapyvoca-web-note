/**
 * @file 05-source/frontend/app-classroom/src/routes/site/site-footer.tsx
 * @purpose Chân trang "đồng cỏ": đồi cỏ nhiều lớp (SVG tự vẽ) + hoa + bụi cỏ đung đưa + Chapy ngồi trên cỏ; bên dưới là sơ đồ trang theo cột (Trang chủ / Khu trò chơi / Góc học tập / Liên kết) + đổi ngôn ngữ + bản quyền
 * @exports SiteFooter
 * @reuses site-nav (NAV_SITEMAP), site-link, site-icons, shared/locale-switch, shell-context
 * @standards SEO (liên kết thật), MOB (mục ≥ 48 px), rule 7, rule 8 (trang trí aria-hidden; đung đưa tắt khi giảm chuyển động/máy yếu)
 * @change openspec/changes/site-polish (trước đó: ui-sunny-shell)
 */
import { lazy, Suspense, useEffect, useRef, useState, type ReactNode } from "react";
import { useT } from "../../app/shell-context";
import { LocaleSwitch } from "../shared/locale-switch";
import { Icon } from "./site-icons";
import { SiteLink } from "./site-link";
import { NAV_SITEMAP } from "./site-nav";
import { usePath } from "../../app/router";
import { useSaleOpen } from "../../app/sale-open";
import { useSiteSettings } from "../../app/site-settings-context";

/** Vị trí hoa trên đồi (x trong viewBox 1200, màu theo lớp). */
const FLOWERS: readonly (readonly [number, number, "a" | "b" | "c"])[] = [
  [70, 70, "a"], [190, 58, "b"], [330, 76, "c"], [480, 62, "a"], [640, 80, "b"], [790, 60, "c"], [930, 74, "a"], [1080, 64, "b"], [1150, 82, "c"],
];

/** Một bông hoa 5 cánh. */
function Flower({ x, y, tone }: { readonly x: number; readonly y: number; readonly tone: "a" | "b" | "c" }): ReactNode {
  return (
    <g transform={`translate(${String(x)} ${String(y)})`}>
      <line x1="0" y1="2" x2="0" y2="16" className="mdw-stem" />
      {[0, 72, 144, 216, 288].map((r) => <ellipse key={r} cx="0" cy="-5" rx="3.2" ry="5" transform={`rotate(${String(r)})`} className={`mdw-petal mdw-petal--${tone}`} />)}
      <circle r="2.6" className="mdw-heart" />
    </g>
  );
}

/** Đồi cỏ phía trên chân trang (trang trí). */
function Meadow(): ReactNode {
  return (
    <div className="mdw" aria-hidden="true" data-ambient>
      <svg className="mdw-hills" viewBox="0 0 1200 120" preserveAspectRatio="none" focusable="false">
        <path d="M0 70 C150 20 300 40 420 55 S700 10 860 40 S1100 30 1200 50 V120 H0Z" className="mdw-hill mdw-hill--far" />
        <path d="M0 85 C120 55 260 70 380 78 S640 45 800 70 S1060 60 1200 72 V120 H0Z" className="mdw-hill mdw-hill--mid" />
        <path d="M0 100 C160 80 320 95 480 92 S760 78 920 92 S1120 86 1200 94 V120 H0Z" className="mdw-hill mdw-hill--near" />
      </svg>
      <svg className="mdw-flowers" viewBox="0 0 1200 120" preserveAspectRatio="xMidYMax slice" focusable="false">
        {FLOWERS.map(([x, y, tone]) => <Flower key={x} x={x} y={y} tone={tone} />)}
      </svg>
      {["a", "b", "c", "d", "e"].map((k) => <span key={k} className={`mdw-tuft mdw-tuft--${k}`} />)}
    </div>
  );
}

const GiftQuick = lazy(() => import("../checkout/gift-quick").then((m) => ({ default: m.GiftQuick })));
const NEAR_MARGIN = "400px";

/** Chỗ đặt thẻ "Tặng Chapy bó cỏ": chân trang sắp cuộn tới mới nạp thẻ + tạo/dùng lại mã QR (chunk zone-checkout; chiều cao giữ sẵn → không xô). */
function FooterGift(): ReactNode {
  const ref = useRef<HTMLDivElement>(null);
  const [near, setNear] = useState(false);
  useEffect(() => {
    const el = ref.current;
    if (!el || near) return undefined;
    if (typeof IntersectionObserver === "undefined") { setNear(true); return undefined; }
    const io = new IntersectionObserver((es) => { if (es.some((e) => e.isIntersecting)) setNear(true); }, { rootMargin: NEAR_MARGIN });
    io.observe(el);
    return () => { io.disconnect(); };
  }, [near]);
  return <div ref={ref} className="sf-gift-slot">{near && <Suspense fallback={null}><GiftQuick /></Suspense>}</div>;
}

type Col = (typeof NAV_SITEMAP)[number];

/** Một cột liên kết; danh sách dài (Góc học tập) chia 2 cột nhỏ để chân trang gọn. */
function LinkCol({ col, sale }: { readonly col: Col; readonly sale: boolean }): ReactNode {
  const t = useT();
  const items = col.items.filter((i) => sale || i.href !== "/mua-goi");
  return (
    <section className={`sf-col${items.length > LONG_LIST ? " sf-col--wide" : ""}`} aria-label={t(col.key)}>
      <h3 className="sf-col__h">{t(col.key)}</h3>
      <ul className={`sf-list${items.length > LONG_LIST ? " sf-list--two" : ""}`}>
        {items.map((i) => <li key={i.href}><SiteLink href={i.href} className="sf-link"><Icon name={i.icon} size={18} />{t(i.key)}</SiteLink></li>)}
      </ul>
    </section>
  );
}
const LONG_LIST = 6;
const safeText = (map: ReadonlyMap<string, unknown>, key: string): string => {
  const v = map.get(key);
  return typeof v === "string" ? v.trim() : "";
};

/** Dòng thông tin liên hệ / pháp lý ở chân trang (cấu hình từ /admin nhóm legal). */
function FooterLegal({ site }: { readonly site: Readonly<Record<string, unknown>> }): ReactNode {
  const t = useT();
  const map = new Map<string, unknown>(Object.entries(site));
  const owner = safeText(map, "legal.ownerName");
  const tax = safeText(map, "legal.taxId");
  const addr = safeText(map, "legal.address");
  const phone = safeText(map, "legal.phone");
  const email = safeText(map, "legal.email");
  const badge = safeText(map, "legal.ecBadgeUrl");
  const parts = [owner, tax ? `${t("site.legal.tax")}: ${tax}` : "", addr, phone, email].filter(Boolean);
  const validBadge = /^https:\/\/[^\s<>]+$/u.test(badge);
  if (parts.length === 0 && !validBadge) return null;
  return (
    <div className="sf-legal" data-testid="footer-legal">
      {parts.length > 0 && <p className="sf-legal__info">{parts.join(" · ")}</p>}
      {validBadge && <a className="sf-legal__badge" href={badge} target="_blank" rel="noopener noreferrer">✓ {t("site.legal.badge")}</a>}
    </div>
  );
}

/** Cột liên kết bổ sung (sơ đồ trang + 2 trang pháp lý). */
function FooterMore(): ReactNode {
  const t = useT();
  return (
    <section className="sf-col" aria-label={t("site.footer.more")}>
      <h3 className="sf-col__h">{t("site.footer.more")}</h3>
      <ul className="sf-list">
        <li><SiteLink href="/so-do-trang" className="sf-link"><Icon name="map" size={18} />{t("site.nav.sitemap")}</SiteLink></li>
        <li><SiteLink href="/chinh-sach-bao-mat" className="sf-link"><Icon name="book" size={18} />{t("site.nav.privacy")}</SiteLink></li>
        <li><SiteLink href="/dieu-khoan" className="sf-link"><Icon name="book" size={18} />{t("site.nav.terms")}</SiteLink></li>
      </ul>
    </section>
  );
}

/** Chân trang công khai (gọn): Trang chủ · Góc học tập (2 cột) · Khu trò chơi + Liên kết gộp một cột · thẻ tặng cỏ bên phải; bản quyền + đổi ngôn ngữ chung một dòng. */
export function SiteFooter(): ReactNode {
  const t = useT();
  const sale = useSaleOpen(); // chưa bán gói → không hiện mục "Mua gói"
  const site = useSiteSettings();
  const [home, games, learn] = NAV_SITEMAP;
  const path = usePath(); // gọi hook mỗi lần vẽ (không đặt sau &&)
  const gift = site["billing.donate"] !== false && path !== "/tang-co"; // hiện thẻ tặng cỏ bất kể đã mở bán gói hay chưa; trang /tang-co đã có QR to nên không lặp lại
  return (
    <footer className="sf">
      <Meadow />
      <div className="sf-field">
        <div className={`sf-inner sf-grid${gift ? " sf-grid--gift" : ""}`}>
          <nav className="sf-cols" aria-label={t("site.nav.sitemap")}>
            {home && <LinkCol col={home} sale={sale} />}
            {learn && <LinkCol col={learn} sale={sale} />}
            <div className="sf-col sf-col--stack">
              {games && <LinkCol col={games} sale={sale} />}
              <FooterMore />
            </div>
          </nav>
          {gift && <aside className="sf-gift-col" aria-label={t("gift.footer.cta")}><FooterGift /></aside>}
          <div className="sf-bottom">
            <div className="sf-bottom__meta">
              <p className="sf-copy">{t("site.footer.copy", { year: 2026 })}</p>
              <FooterLegal site={site} />
            </div>
            <div className="sf-lang"><LocaleSwitch /></div>
          </div>
        </div>
      </div>
    </footer>
  );
}
