/**
 * @file 05-source/frontend/app-classroom/src/routes/site/site-layout.tsx
 * @purpose Khung mọi trang công khai (bảng màu sunny qua data-site): đầu trang, thanh trái (máy tính bảng), nội dung, chân trang, thanh dưới (điện thoại), hạt trang trí nền
 * @exports SiteLayout
 * @reuses site-header, site-footer, mobile-nav, shell-context
 * @standards ADR-0015, MOB-01..12, rule 8 (trang trí aria-hidden, tắt khi giảm chuyển động)
 * @change openspec/changes/ui-sunny-shell
 */
import { useRef, type ReactNode } from "react";
import { useAmbientBudget } from "./use-ambient";
import { BottomNav, SideRail } from "./mobile-nav";
import { SiteFooter } from "./site-footer";
import { SiteHeader } from "./site-header";
import "./site.css";

/** Hạt trang trí nền (chấm màu như giấy dán). */
function Confetti(): ReactNode {
  return (
    <div className="site-dots" aria-hidden="true" data-ambient>
      {Array.from({ length: 10 }, (_, i) => <span key={i} className="site-dot" />)}
    </div>
  );
}

/** Khung trang công khai. */
export function SiteLayout({ children, testId, xp, stars }: { readonly children: ReactNode; readonly testId?: string; readonly xp?: number; readonly stars?: number }): ReactNode {
  const root = useRef<HTMLDivElement>(null);
  useAmbientBudget(root);
  return (
    <div className="site" data-site="sunny" data-testid={testId} ref={root}>
      <Confetti />
      <SiteHeader {...(xp === undefined ? {} : { xp })} {...(stars === undefined ? {} : { stars })} />
      <div className="site-body">
        <SideRail />
        <main className="site-main" id="main">{children}</main>
      </div>
      <SiteFooter />
      <BottomNav />
    </div>
  );
}
