/**
 * @file 05-source/frontend/app-classroom/src/routes/site/site-header.tsx
 * @purpose Đầu trang công khai hiện đại: logo ChapyVoca, menu chính (Khu trò chơi mở danh sách game: học từ / lớp học), thẻ Cá nhân học viên tích hợp Google (ảnh đại diện Google mặc định khi đã đăng nhập + huy hiệu Google + XP + sao)
 * @exports SiteHeader
 * @reuses site-nav, site-link, site-icons, app/account, shell-context (useT)
 * @standards WCAG (menu: aria-expanded, Esc đóng, bấm ngoài đóng), MOB-01..05 (≥ 48 px), rule 7
 * @change openspec/changes/modernize-google-account-ui
 */
import { useEffect, useId, useRef, useState, type ReactNode } from "react";
import { useAccount } from "../../app/account";
import { useT } from "../../app/shell-context";
import { GoogleMark, Icon } from "./site-icons";
import { SiteLink } from "./site-link";
import { NAV_GAMES, NAV_MAIN } from "./site-nav";

const DEFAULT_AVATAR = "/brand/chapy-256.webp";

/** Menu thả "Khu trò chơi" (đóng bằng Esc, bấm ra ngoài, hoặc chọn mục). */
function GamesMenu(): ReactNode {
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
        {t("site.nav.games")} <span className="sh-caret" aria-hidden="true">▾</span>
      </button>
      <ul id={id} className="sh-drop" hidden={!open} onClick={() => { setOpen(false); }}>
        {NAV_GAMES.map((g) => <li key={g.href}><SiteLink href={g.href} className="sh-drop__item"><Icon name={g.icon} size={20} />{t(g.key)}</SiteLink></li>)}
      </ul>
    </li>
  );
}

/** Tính tên hiển thị, ảnh đại diện và cờ huy hiệu Google từ trạng thái tài khoản. */
function learnerChipView(account: ReturnType<typeof useAccount>, imgErr: boolean): { readonly name: string | null; readonly avatar: string; readonly googleBadge: boolean } {
  if (account.kind !== "learner") return { name: null, avatar: DEFAULT_AVATAR, googleBadge: account.kind === "guest" };
  return {
    name: account.profile ? account.profile.displayName : null,
    avatar: !imgErr && account.googleImage ? account.googleImage : DEFAULT_AVATAR,
    googleBadge: account.googleLinked,
  };
}

/** Thẻ Cá nhân học viên (tích hợp huy hiệu Google + ảnh đại diện Google mặc định). */
function LearnerChip({ xp, stars }: { readonly xp: number; readonly stars: number }): ReactNode {
  const t = useT();
  const level = Math.floor(xp / 100);
  const account = useAccount();
  const [imgErr, setImgErr] = useState(false);
  const view = learnerChipView(account, imgErr);
  return (
    <SiteLink href="/ca-nhan" className="sh-learner" testId="header-learner-chip" label={t("site.learner.label", { xp, stars })}>
      <span className="sh-learner__avatar-wrap">
        <img src={view.avatar} width="44" height="44" alt="" decoding="async" referrerPolicy="no-referrer"
          className="sh-learner__face" data-testid="learner-chip-avatar" onError={() => { setImgErr(true); }} />
        {view.googleBadge && <span className="sh-learner__badge" aria-hidden="true"><GoogleMark size={12} /></span>}
      </span>
      <span className="sh-learner__text">
        <span className="sh-learner__name" data-testid="learner-chip-name">{view.name ?? t(account.kind === "guest" ? "site.learner.signIn" : "site.learner.name", { level: level + 1 })}</span>
        <progress className="sh-xp" value={xp % 100} max={100} aria-hidden="true" />
        <span className="sh-learner__stars"><Icon name="star" size={16} /> {stars}</span>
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
            {NAV_MAIN.map((n) => (n.href === "/tro-choi"
              ? <GamesMenu key={n.href} />
              : <li key={n.href}><SiteLink href={n.href} className="sh-link">{t(n.key)}</SiteLink></li>))}
          </ul>
        </nav>
        <LearnerChip xp={xp} stars={stars} />
      </div>
    </header>
  );
}
