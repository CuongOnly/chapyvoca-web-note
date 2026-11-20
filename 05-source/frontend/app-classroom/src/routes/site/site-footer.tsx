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

/** Chỗ đặt thẻ "Tặng Chapy bó cỏ" (chỉ khi chưa bán gói): chân trang sắp cuộn tới mới nạp thẻ + tạo/dùng lại mã QR (chunk zone-checkout; chiều cao giữ sẵn → không xô). */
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

/** Chân trang công khai. */
export function SiteFooter(): ReactNode {
  const t = useT();
  const sale = useSaleOpen(); // chưa bán gói → không hiện "Mua gói", hiện Chapy xin bó cỏ (add-launch-access)
  const site = useSiteSettings();
  return (
    <footer className="sf">
      <Meadow />
      <div className="sf-field">
        <div className="sf-inner">
          <h2 className="sf-title">{t("site.nav.sitemap")}</h2>
          <div className="sf-cols">
            {NAV_SITEMAP.map((col) => (
              <section key={col.key} className="sf-col" aria-label={t(col.key)}>
                <h3 className="sf-col__h">{t(col.key)}</h3>
                <ul className="sf-list">
                  {col.items.filter((i) => sale || i.href !== "/mua-goi").map((i) => <li key={i.href}><SiteLink href={i.href} className="sf-link"><Icon name={i.icon} size={18} />{t(i.key)}</SiteLink></li>)}
                </ul>
              </section>
            ))}
            <section className="sf-col" aria-label={t("site.footer.more")}>
              <h3 className="sf-col__h">{t("site.footer.more")}</h3>
              <ul className="sf-list">
                <li><SiteLink href="/so-do-trang" className="sf-link"><Icon name="map" size={18} />{t("site.nav.sitemap")}</SiteLink></li>
                <li><SiteLink href="/lop-hoc" className="sf-link"><Icon name="class" size={18} />{t("site.footer.teachers")}</SiteLink></li>
              </ul>
              <div className="sf-lang"><LocaleSwitch /></div>
              {!sale && site["billing.donate"] !== false && <FooterGift />}
            </section>
          </div>
          <p className="sf-copy">{t("site.footer.copy", { year: 2026 })}</p>
        </div>
      </div>
    </footer>
  );
}
