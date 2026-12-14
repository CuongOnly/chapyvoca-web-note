/**
 * @file 05-source/frontend/app-classroom/src/routes/account/account-page.tsx
 * @purpose Trang cá nhân /ca-nhan (Modern Bento): khách → thẻ đăng nhập Google 2 khối hiện đại; học viên mới → đăng ký phụ; học viên → bảng Bento hồ sơ (ảnh đại diện Google mặc định, huy hiệu Google, cấp HSK, 3 ô chỉ số lớn, học ngay, sửa hồ sơ, đổi tài khoản Google, đăng xuất)
 * @exports AccountPage
 * @reuses app/account, app/learner (useLearnerTotals), account/profile-form, site/{site-layout,site-icons}, shell-context, app/router (navigate)
 * @standards UX (một hành động chính mỗi màn), SEC-01 (không hiện email), WCAG (tiêu đề, role=status/alert), MOB, ADR-0017
 * @change openspec/changes/modernize-google-account-ui
 */
import type { LearnerProfile } from "@classplay/schemas";
import { useState, type ReactNode } from "react";
import { preferredLevelOf, signOutAccount, startGoogleSignIn, switchGoogleAccount, useAccount } from "../../app/account";
import { useLearnerTotals } from "../../app/learner";
import { navigate } from "../../app/router";
import { useT } from "../../app/shell-context";
import { GoogleMark, Icon } from "../site/site-icons";
import type { SiteIcon } from "../site/site-nav";
import { SiteLayout } from "../site/site-layout";
import { AccessBadge, useMyAccess } from "../checkout/access-badge";
import { useSaleOpen } from "../../app/sale-open";
import { LearnedSummary } from "../learn/learned-summary";
import { ConsentCheck } from "../shared/consent-check";
import { ProfileForm } from "./profile-form";
import "../home/home.css";
import "../learn/learn.css";
import "./account.css";

const PERKS: readonly (readonly [string, SiteIcon])[] = [["save", "star"], ["level", "book"], ["league", "trophy"]];

/** Mã lỗi Better Auth gắn vào trang lỗi (?loi=google&error=…): tài khoản đặc quyền bị chặn hay lỗi khác (hiện mã để dò). */
function googleFailure(): { readonly privileged: boolean; readonly code: string } | null {
  if (typeof location === "undefined") return null;
  const q = new URLSearchParams(location.search);
  if (q.get("loi") !== "google") return null;
  const code = (q.get("error") ?? "unknown").replace(/[^a-z0-9_]/gi, "").slice(0, 40);
  return { privileged: code === "unable_to_create_session" || code === "account_not_linked" || code === "unable_to_link_account", code };
}

/** Khách: thẻ Hero mời đăng nhập Google hiện đại. */
function SignInCard(): ReactNode {
  const t = useT();
  const [failed, setFailed] = useState(false);
  const [agreed, setAgreed] = useState(false);
  const failure = googleFailure();
  const go = async (): Promise<void> => { if (!agreed) return; setFailed(!(await startGoogleSignIn())); };
  return (
    <section className="ln-panel ac-card ac-guest" data-testid="account-guest">
      <div className="ac-guest__hero">
        <div className="ac-chapy-halo"><img src="/brand/chapy-256.webp" width="112" height="112" alt={t("stage.mascotAlt")} className="ac-chapy" /></div>
        <h2 className="hm-title ac-guest__title">{t("account.guestTitle")}</h2>
        <div className="ac-auth-box">
          <ConsentCheck id="account-consent" checked={agreed} onChange={setAgreed} />
          <button type="button" className="ac-google" disabled={!agreed} onClick={() => { void go(); }} data-testid="google-sign-in"><GoogleMark size={22} /><span>{t("account.google")}</span></button>
          {failed && <p className="ac-error" role="alert">{t("account.googleOff")}</p>}
          {failure && <p className="ac-error" role="alert" data-testid="google-error">{t(failure.privileged ? "account.blocked" : "account.googleFailed", { code: failure.code })}</p>}
          <p className="hm-note ac-privacy">{t("account.privacy")}</p>
        </div>
      </div>
      <ul className="ac-perks">
        {PERKS.map(([k, ic]) => <li key={k} className="ac-perk"><span className="ac-perk__icon"><Icon name={ic} size={22} /></span><span>{t(`account.perk.${k}`)}</span></li>)}
      </ul>
    </section>
  );
}

/** Chữ cái đầu của tên (fallback khi không có ảnh Google). */
const initialOf = (name: string): string => Array.from(name.trim()).at(0)?.toUpperCase() ?? "C";

/** Ba chỉ số Bento hiển thị. */
function statsOf(x: { readonly xp: number; readonly streak: number; readonly memorized: number } | null): readonly (readonly [string, number, SiteIcon])[] {
  return [["xp", x?.xp ?? 0, "star"], ["streak", x?.streak ?? 0, "calendar"], ["memorized", x?.memorized ?? 0, "book"]];
}

/** Khối Avatar Google + huy hiệu góc. */
function AccountAvatar({ name, googleImage }: { readonly name: string; readonly googleImage: string | null }): ReactNode {
  const [imgErr, setImgErr] = useState(false);
  const showImg = Boolean(googleImage && !imgErr);
  return (
    <div className="ac-avatar-wrap">
      {showImg
        ? <img src={googleImage ?? ""} width="88" height="88" alt="" decoding="async" referrerPolicy="no-referrer" className="ac-avatar ac-avatar--img" data-testid="account-avatar-img" onError={() => { setImgErr(true); }} />
        : <span className="ac-avatar" aria-hidden="true">{initialOf(name)}</span>}
      <span className="ac-avatar__badge" aria-hidden="true"><GoogleMark size={16} /></span>
    </div>
  );
}

/** Xuất hồ sơ & thống kê học tập hiện tại ra tệp JSON (0 giây chờ — Luật 91/2025/QH15). */
function downloadMyData(p: LearnerProfile, totals: { readonly xp: number; readonly streak: number; readonly memorized: number } | null): void {
  const payload = { exportedAt: new Date().toISOString(), site: "chapyvoca.io.vn", profile: p, stats: totals };
  const url = URL.createObjectURL(new Blob([JSON.stringify(payload, null, 2)], { type: "application/json" }));
  const a = document.createElement("a");
  a.href = url;
  a.download = "chapyvoca-du-lieu-ca-nhan.json";
  a.click();
  setTimeout(() => { URL.revokeObjectURL(url); }, 1000);
}

/** Nút xoá vĩnh viễn tài khoản & toàn bộ dữ liệu cá nhân ngay lập tức (0 giây chờ — Luật BVDLCN 91/2025/QH15). */
function DeleteAccountBox(): ReactNode {
  const t = useT();
  const [ask, setAsk] = useState(false);
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState(false);
  const run = async (): Promise<void> => {
    setBusy(true);
    setErr(false);
    const r = await import("../../app/api-zone").then((m) => m.deleteAccount()).catch(() => null);
    if (!r?.ok) { setBusy(false); setErr(true); return; }
    await signOutAccount();
  };
  if (!ask) return <button type="button" className="cp-button ac-signout" onClick={() => { setAsk(true); }} data-testid="account-delete">{t("account.deleteBtn")}</button>;
  return (
    <div className="ac-del-confirm" role="alertdialog" aria-label={t("account.deleteBtn")} data-testid="account-delete-confirm">
      <p className="ac-error">{t("account.deleteConfirm")}</p>
      {err && <p className="ac-error" role="alert">{t("account.deleteError")}</p>}
      <div className="ac-google-bar">
        <button type="button" className="cp-button ac-signout" disabled={busy} onClick={() => { void run(); }} data-testid="account-delete-yes">{t("account.deleteYes")}</button>
        <button type="button" className="cp-button" disabled={busy} onClick={() => { setAsk(false); setErr(false); }} data-testid="account-delete-no">{t("account.deleteNo")}</button>
      </div>
    </div>
  );
}

/** Bảng Bento hồ sơ học viên đã đăng nhập. */
function ProfileCard(props: { readonly p: LearnerProfile; readonly googleImage: string | null; readonly googleLinked: boolean; readonly onEdit: () => void }): ReactNode {
  const { p, googleImage, googleLinked, onEdit } = props;
  const t = useT();
  const totals = useLearnerTotals();
  const level = preferredLevelOf(p) ?? "1";
  const stats = statsOf(totals);
  return (
    <section className="ln-panel ac-card ac-card--me" data-testid="account-profile">
      <div className="ac-identity">
        <AccountAvatar name={p.displayName} googleImage={googleImage} />
        <div className="ac-identity__info">
          <div className="ac-identity__head">
            <h2 className="hm-title ac-identity__name" data-testid="account-name">{p.displayName}</h2>
            {googleLinked
              ? <span className="ac-linked" data-testid="account-google-linked"><GoogleMark size={16} /> ✓ {t("account.googleLinked")}</span>
              : <button type="button" className="ac-google ac-google--sm" onClick={() => { void startGoogleSignIn("/ca-nhan"); }} data-testid="account-google-link"><GoogleMark size={18} />{t("account.googleLink")}</button>}
          </div>
          <p className="ac-tags">
            <span className="ac-tag ac-tag--level">{p.hskLevel === "0" ? t("account.level0") : `HSK ${p.hskLevel}`}</span>
            <span className="ac-tag">{t(`account.persona-${p.persona}`)}</span>
            <span className="ac-tag">{t(`account.goal-${p.goal}`)}</span>
            <span className="ac-tag">{t("account.minutesN", { n: p.dailyMinutes })}</span>
          </p>
        </div>
        <div className="ac-identity__cta">
          <button type="button" className="hm-play hm-play--big" onClick={() => { navigate("/hoc/mau-cau"); }}>{t("account.studyNow", { level })}</button>
          <button type="button" className="cp-button" onClick={onEdit} data-testid="account-edit">{t("account.edit")}</button>
        </div>
      </div>
      <dl className="ac-stats">{stats.map(([k, n, ic]) => <div key={k} className={`ac-stat ac-stat--${k}`}><dt className="ac-stat__label"><Icon name={ic} size={18} />{t(`account.stat.${k}`)}</dt><dd className="ac-stat__val">{n}</dd></div>)}</dl>
      <div className="ac-google-bar">
        <button type="button" className="cp-button" onClick={() => { downloadMyData(p, totals); }} data-testid="account-export-json">{t("account.exportJson")}</button>
        <button type="button" className="ac-google ac-google--switch" onClick={() => { void switchGoogleAccount("/ca-nhan"); }} data-testid="account-switch-google"><GoogleMark size={18} /><span>{t("account.switchGoogle")}</span></button>
        <button type="button" className="cp-button ac-signout" onClick={() => { void signOutAccount(); }} data-testid="account-sign-out">{t("account.signOut")}</button>
      </div>
      <DeleteAccountBox />
    </section>
  );
}

/** Trang cá nhân. */
export function AccountPage(): ReactNode {
  const t = useT();
  const a = useAccount();
  const [editing, setEditing] = useState(false);
  const access = useMyAccess(a.kind === "learner");
  const sale = useSaleOpen(); // chưa bán gói → không hiện "Gói của bạn" (add-launch-access)
  const body = a.kind === "loading" ? <p className="ln-msg" role="status">{t("learn.loading")}</p>
    : a.kind === "guest" ? <SignInCard />
    : !a.profile || editing ? (
      <section className="ln-panel ac-card">
        <h2 className="hm-title">{t(a.profile ? "account.editTitle" : "account.welcome", { name: a.googleName })}</h2>
        <ProfileForm initial={a.profile} googleName={a.googleName} onDone={() => { setEditing(false); scrollTo({ top: 0 }); }} />
      </section>
    ) : <ProfileCard p={a.profile} googleImage={a.googleImage} googleLinked={a.googleLinked} onEdit={() => { setEditing(true); }} />;
  return (
    <SiteLayout testId="account-ready">
      <div className="hm-hello"><h1 className="hm-h1">{t("account.title")}</h1><p className="hm-lead">{t("account.lead")}</p></div>
      {sale && <AccessBadge access={access} buy />}
      {body}
      {a.kind !== "loading" && <LearnedSummary />}
    </SiteLayout>
  );
}
