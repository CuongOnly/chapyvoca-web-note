/**
 * @file 05-source/frontend/app-classroom/src/routes/site/site-layout.tsx
 * @purpose Khung mọi trang công khai (bảng màu sunny qua data-site): đầu trang, thanh trái (máy tính bảng), nội dung, chân trang, thanh dưới (điện thoại), hạt trang trí nền
 * @exports SiteLayout
 * @reuses site-header, site-footer, mobile-nav, app/learner (XP + sao của học viên)
 * @standards ADR-0015, MOB-01..12, rule 8 (trang trí aria-hidden, tắt khi giảm chuyển động)
 * @change openspec/changes/ui-sunny-shell
 */
import { useRef, type ReactNode } from "react";
import { useLearnerTotals } from "../../app/learner";
import { useAmbientBudget } from "./use-ambient";
import { BottomNav, SideRail } from "./mobile-nav";
import { SiteFooter } from "./site-footer";
import { SiteHeader } from "./site-header";
import { usePath } from "../../app/router";
import { useShell, useT } from "../../app/shell-context";
import { useSiteSettings } from "../../app/site-settings-context";
import { useDelight } from "./use-delight";
import { useSeo } from "./use-seo";
import { Icon } from "./site-icons";
import { SiteLink } from "./site-link";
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
/** Nút chat nổi "Hỏi Chapy" (ẩn ở chính trang hỏi đáp). */
function ChatFab(): ReactNode {
  const t = useT();
  if (usePath() === "/hoi-dap") return null;
  return <SiteLink href="/hoi-dap" className="sl-chat" label={t("support.fab")}><Icon name="chat" size={28} /></SiteLink>;
}

export function SiteLayout({ children, testId }: { readonly children: ReactNode; readonly testId?: string }): ReactNode {
  const root = useRef<HTMLDivElement>(null);
  useAmbientBudget(root);
  const site = useSiteSettings();
  useDelight(useShell().state.locale, site);
  useSeo(usePath(), site);
  const totals = useLearnerTotals();
  return (
    <div className="site" data-site="sunny" data-testid={testId} ref={root}>
      <Confetti />
      <SiteHeader xp={totals?.xp ?? 0} stars={totals?.memorized ?? 0} />
      <div className="site-body">
        <SideRail />
        <main className="site-main" id="main">{children}</main>
      </div>
      <SiteFooter />
      <BottomNav />
      <ChatFab />
    </div>
  );
}
