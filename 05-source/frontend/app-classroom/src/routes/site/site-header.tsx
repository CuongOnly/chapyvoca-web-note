/**
 * @file 05-source/frontend/app-classroom/src/routes/site/site-header.tsx
 * @purpose Đầu trang công khai "Glass Dock 2027": thanh kính mờ dính đầu trang (mảnh dần khi cuộn — CSS scroll-timeline, không JS), menu dạng điều khiển phân đoạn có biểu tượng + chấm sáng mục đang mở (Khu trò chơi mở danh sách game), thẻ học viên gọn với vòng XP quanh ảnh đại diện Google; khách thấy nút "Đăng nhập" nổi bật; đang kiểm phiên → khung shimmer (không hiện chữ sai)
 * @exports SiteHeader
 * @reuses site-nav, site-link, site-icons, app/account, shell-context (useT), shared/buy-plan-button (nút Mở full 100% → /mua-goi)
 * @standards WCAG (menu: aria-expanded, Esc đóng, bấm ngoài đóng), MOB-01..05 (≥ 48 px), rule 7
 * @change openspec/changes/modernize-google-account-ui, openspec/changes/add-quick-plans
 */
import { lazy, Suspense, useEffect, useId, useRef, useState, type ReactNode } from "react";
import { useAccount } from "../../app/account";
import { useT } from "../../app/shell-context";
import { GoogleMark, Icon } from "./site-icons";
import { SiteLink } from "./site-link";
import { NAV_GAMES, NAV_MAIN } from "./site-nav";

/** Nút "Mở full 100%" nạp lười (kiểm tra gói/mở bán không vào shell — ngân sách 250 KB). */
const BuyPlanButton = lazy(() => import("../shared/buy-plan-button").then((m) => ({ default: m.BuyPlanButton })));

const DEFAULT_AVATAR = "/brand/chapy-256.webp";
/** Chu vi vòng XP (r = 21 trong khung 48). */
const RING = 131.95;
const XP_PER_LEVEL = 100;

/** Menu thả "Khu trò chơi" (đóng bằng Esc, bấm ra ngoài, hoặc chọn mục). */
function GamesMenu({ icon }: { readonly icon: ReactNode }): ReactNode {
  const t = useT();
  const [open, setOpen] = useState(false);
  const box = useRef<HTMLLIElement>(null);
  const id = useId();
  useEffect(() => {
    if (!open) return undefined;
    const away = (e: Event): void => { if (e.target instanceof Node && !box.current?.contains(e.target)) setOpen(false); };
    const esc = (e: KeyboardEvent): void => { if (e.key === "Escape") setOpen(false); };
    document.addEventListener("pointerdown", away);
    document.addEventListener("keydown", esc);
    return () => { document.removeEventListener("pointerdown", away); document.removeEventListener("keydown", esc); };
  }, [open]);
  return (
    <li className="sh-menu" ref={box}>
      <button type="button" className="sh-link" aria-expanded={open} aria-controls={id} onClick={() => { setOpen(!open); }}>
        {icon}<span>{t("site.nav.games")}</span><svg className="sh-caret" width="10" height="10" viewBox="0 0 10 10" aria-hidden="true"><path d="M2 3.5 5 6.5 8 3.5" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" /></svg>
      </button>
      <ul id={id} className="sh-drop" hidden={!open} onClick={() => { setOpen(false); }}>
        {NAV_GAMES.map((g) => <li key={g.href}><SiteLink href={g.href} className="sh-drop__item"><span className="sh-drop__icon"><Icon name={g.icon} size={18} /></span>{t(g.key)}</SiteLink></li>)}
      </ul>
    </li>
  );
}

type ChipKind = "wait" | "guest" | "learner";

/** Tên hiển thị, ảnh đại diện, kiểu thẻ và cờ huy hiệu Google từ trạng thái tài khoản. */
function learnerChipView(account: ReturnType<typeof useAccount>, imgErr: boolean): { readonly kind: ChipKind; readonly name: string | null; readonly avatar: string; readonly googleBadge: boolean } {
  if (account.kind === "loading" || (account.kind === "guest" && account.offline === true)) return { kind: "wait", name: null, avatar: DEFAULT_AVATAR, googleBadge: false }; // máy chủ chưa trả lời: chưa biết đã đăng nhập hay chưa
  if (account.kind === "guest") return { kind: "guest", name: null, avatar: DEFAULT_AVATAR, googleBadge: true };
  return {
    kind: "learner",
    name: account.profile ? account.profile.displayName : null,
    avatar: !imgErr && account.googleImage ? account.googleImage : DEFAULT_AVATAR,
    googleBadge: account.googleLinked,
  };
}

/** Ảnh đại diện trong vòng XP (SVG — không cần biến CSS động). */
function AvatarRing({ src, progress, badge, onError }: { readonly src: string; readonly progress: number; readonly badge: boolean; readonly onError: () => void }): ReactNode {
  return (
    <span className="sh-learner__avatar-wrap">
      <svg className="sh-ring" viewBox="0 0 48 48" aria-hidden="true">
        <circle className="sh-ring__track" cx="24" cy="24" r="21" />
        <circle className="sh-ring__value" cx="24" cy="24" r="21" strokeDasharray={`${(progress * RING).toFixed(1)} ${String(RING)}`} />
      </svg>
      <img src={src} width="36" height="36" alt="" decoding="async" referrerPolicy="no-referrer"
        className="sh-learner__face" data-testid="learner-chip-avatar" onError={onError} />
      {badge && <span className="sh-learner__badge" aria-hidden="true"><GoogleMark size={10} /></span>}
    </span>
  );
}

/** Thẻ Cá nhân học viên: khách → nút Đăng nhập; học viên → vòng XP + tên + cấp + sao; đang kiểm phiên → shimmer. */
function LearnerChip({ xp, stars }: { readonly xp: number; readonly stars: number }): ReactNode {
  const t = useT();
  const level = Math.floor(xp / XP_PER_LEVEL) + 1;
  const account = useAccount();
  const [imgErr, setImgErr] = useState(false);
  const view = learnerChipView(account, imgErr);
  const name = view.kind === "wait" ? "" : view.name ?? t(view.kind === "guest" ? "site.learner.signIn" : "site.learner.name", { level });
  return (
    <SiteLink href="/ca-nhan" className={`sh-learner sh-learner--${view.kind}`} testId="header-learner-chip" label={t("site.learner.label", { xp, stars })}>
      <AvatarRing src={view.avatar} progress={view.kind === "learner" ? (xp % XP_PER_LEVEL) / XP_PER_LEVEL : 0} badge={view.googleBadge} onError={() => { setImgErr(true); }} />
      <span className="sh-learner__text">
        <span className="sh-learner__name" data-testid="learner-chip-name">{name}</span>
        {view.kind === "learner" && (
          <span className="sh-learner__meta">
            <span className="sh-learner__lv">{t("site.learner.level", { level })}</span>
            <span className="sh-learner__stars"><Icon name="star" size={13} />{stars}</span>
          </span>
        )}
      </span>
    </SiteLink>
  );
}

/** Đầu trang công khai. */
export function SiteHeader({ xp = 0, stars = 0 }: { readonly xp?: number; readonly stars?: number }): ReactNode {
  const t = useT();
  return (
    <header className="sh">
      <div className="sh-bar">
        <SiteLink href="/" className="sh-brand" label={t("app.name")}>
          <img src="/brand/chapyvoca-logo-480.webp" width="168" height="84" alt={t("app.name")} decoding="async" />
        </SiteLink>
        <nav className="sh-nav" aria-label={t("site.nav.label")}>
          <ul className="sh-list">
            {NAV_MAIN.map((n) => {
              const icon = <Icon name={n.icon} size={17} />;
              return n.href === "/tro-choi"
                ? <GamesMenu key={n.href} icon={icon} />
                : <li key={n.href}><SiteLink href={n.href} className="sh-link">{icon}<span>{t(n.key)}</span></SiteLink></li>;
            })}
          </ul>
        </nav>
        <Suspense fallback={null}><BuyPlanButton label={t("site.buy")} className="sh-buy" testId="header-buy" /></Suspense>
        <LearnerChip xp={xp} stars={stars} />
      </div>
    </header>
  );
}
