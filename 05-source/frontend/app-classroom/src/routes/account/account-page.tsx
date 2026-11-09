/**
 * @file 05-source/frontend/app-classroom/src/routes/account/account-page.tsx
 * @purpose Trang cá nhân /ca-nhan: khách → thẻ đăng nhập Google (lợi ích, ghi chú riêng tư, lỗi tài khoản giáo viên/quản trị); học viên mới → đăng ký phụ; học viên → hồ sơ (tên, cấp, bạn là ai, mục tiêu, XP, chuỗi ngày), sửa hồ sơ, học ngay đúng cấp, đăng xuất
 * @exports AccountPage
 * @reuses app/account, app/learner (useLearnerTotals), account/profile-form, site/site-layout, shell-context, app/router (navigate)
 * @standards UX (một hành động chính mỗi màn), SEC-01 (không hiện email), WCAG (tiêu đề, role=status/alert), MOB, ADR-0017
 * @change openspec/changes/add-google-sign-in
 */
import type { LearnerProfile } from "@classplay/schemas";
import { useState, type ReactNode } from "react";
import { preferredLevelOf, signOutAccount, startGoogleSignIn, useAccount } from "../../app/account";
import { useLearnerTotals } from "../../app/learner";
import { navigate } from "../../app/router";
import { useT } from "../../app/shell-context";
import { SiteLayout } from "../site/site-layout";
import { ProfileForm } from "./profile-form";
import "../home/home.css";
import "../learn/learn.css";
import "./account.css";

/** Logo chữ G nhiều màu (vẽ tay, theo hướng dẫn nút Google). */
function GoogleMark(): ReactNode {
  return (
    <svg viewBox="0 0 48 48" width="22" height="22" aria-hidden="true" className="ac-g">
      <path fill="#EA4335" d="M24 9.5c3.5 0 6.6 1.2 9.1 3.6l6.8-6.8C35.8 2.4 30.3 0 24 0 14.6 0 6.6 5.4 2.7 13.3l7.9 6.1C12.5 13.6 17.8 9.5 24 9.5z" />
      <path fill="#4285F4" d="M46.1 24.5c0-1.6-.1-3.1-.4-4.5H24v9h12.4c-.5 2.9-2.2 5.3-4.6 6.9l7.5 5.8c4.4-4 6.8-10 6.8-17.2z" />
      <path fill="#FBBC05" d="M10.6 28.6A14.5 14.5 0 0 1 9.5 24c0-1.6.3-3.2.8-4.6l-7.9-6.1A24 24 0 0 0 0 24c0 3.9.9 7.5 2.6 10.7l8-6.1z" />
      <path fill="#34A853" d="M24 48c6.5 0 11.9-2.1 15.9-5.8l-7.5-5.8c-2.1 1.4-4.9 2.3-8.4 2.3-6.2 0-11.5-4.2-13.4-9.9l-8 6.1C6.6 42.6 14.6 48 24 48z" />
    </svg>
  );
}

/** Mã lỗi Better Auth gắn vào trang lỗi (?loi=google&error=…): tài khoản đặc quyền bị chặn hay lỗi khác (hiện mã để dò). */
function googleFailure(): { readonly privileged: boolean; readonly code: string } | null {
  if (typeof location === "undefined") return null;
  const q = new URLSearchParams(location.search);
  if (q.get("loi") !== "google") return null;
  const code = (q.get("error") ?? "unknown").replace(/[^a-z0-9_]/gi, "").slice(0, 40);
  return { privileged: code === "unable_to_create_session" || code === "account_not_linked" || code === "unable_to_link_account", code };
}

/** Khách: mời đăng nhập Google. */
function SignInCard(): ReactNode {
  const t = useT();
  const [failed, setFailed] = useState(false);
  const failure = googleFailure();
  const go = async (): Promise<void> => { setFailed(!(await startGoogleSignIn())); };
  return (
    <section className="ln-panel ac-card" data-testid="account-guest">
      <img src="/brand/chapy-256.webp" width="120" height="120" alt={t("stage.mascotAlt")} className="ac-chapy" />
      <h2 className="hm-title">{t("account.guestTitle")}</h2>
      <ul className="ac-perks">{["save", "level", "league"].map((k) => <li key={k}>{t(`account.perk.${k}`)}</li>)}</ul>
      <button type="button" className="ac-google" onClick={() => { void go(); }} data-testid="google-sign-in"><GoogleMark />{t("account.google")}</button>
      {failed && <p className="ac-error" role="alert">{t("account.googleOff")}</p>}
      {failure && <p className="ac-error" role="alert" data-testid="google-error">{t(failure.privileged ? "account.blocked" : "account.googleFailed", { code: failure.code })}</p>}
      <p className="hm-note">{t("account.privacy")}</p>
    </section>
  );
}

/** Chữ cái đầu của tên (avatar). */
const initialOf = (name: string): string => Array.from(name.trim()).at(0)?.toUpperCase() ?? "C";

/** Ba chỉ số hiển thị. */
function statsOf(x: { readonly xp: number; readonly streak: number; readonly memorized: number } | null): readonly (readonly [string, number])[] {
  return [["xp", x?.xp ?? 0], ["streak", x?.streak ?? 0], ["memorized", x?.memorized ?? 0]];
}

/** Hồ sơ đã có. */
function ProfileCard({ p, onEdit }: { readonly p: LearnerProfile; readonly onEdit: () => void }): ReactNode {
  const t = useT();
  const totals = useLearnerTotals();
  const level = preferredLevelOf(p) ?? "1";
  const stats = statsOf(totals);
  return (
    <section className="ln-panel ac-card ac-card--me" data-testid="account-profile">
      <span className="ac-avatar" aria-hidden="true">{initialOf(p.displayName)}</span>
      <h2 className="hm-title" data-testid="account-name">{p.displayName}</h2>
      <p className="ac-tags">
        <span className="ac-tag">{p.hskLevel === "0" ? t("account.level0") : `HSK ${p.hskLevel}`}</span>
        <span className="ac-tag">{t(`account.persona-${p.persona}`)}</span>
        <span className="ac-tag">{t(`account.goal-${p.goal}`)}</span>
        <span className="ac-tag">{t("account.minutesN", { n: p.dailyMinutes })}</span>
      </p>
      <dl className="hsk-note__stats ac-stats">{stats.map(([k, n]) => <div key={k} className="hsk-note__stat"><dt>{t(`account.stat.${k}`)}</dt><dd>{n}</dd></div>)}</dl>
      <div className="ac-actions">
        <button type="button" className="hm-play hm-play--big" onClick={() => { navigate("/hoc/mau-cau"); }}>{t("account.studyNow", { level })}</button>
        <button type="button" className="cp-button" onClick={onEdit} data-testid="account-edit">{t("account.edit")}</button>
        <button type="button" className="cp-button" onClick={() => { void signOutAccount(); }} data-testid="account-sign-out">{t("account.signOut")}</button>
      </div>
    </section>
  );
}

/** Trang cá nhân. */
export function AccountPage(): ReactNode {
  const t = useT();
  const a = useAccount();
  const [editing, setEditing] = useState(false);
  const body = a.kind === "loading" ? <p className="ln-msg" role="status">{t("learn.loading")}</p>
    : a.kind === "guest" ? <SignInCard />
    : !a.profile || editing ? (
      <section className="ln-panel ac-card">
        <h2 className="hm-title">{t(a.profile ? "account.editTitle" : "account.welcome", { name: a.googleName })}</h2>
        <ProfileForm initial={a.profile} googleName={a.googleName} onDone={() => { setEditing(false); scrollTo({ top: 0 }); }} />
      </section>
    ) : <ProfileCard p={a.profile} onEdit={() => { setEditing(true); }} />;
  return (
    <SiteLayout testId="account-ready">
      <div className="hm-hello"><h1 className="hm-h1">{t("account.title")}</h1><p className="hm-lead">{t("account.lead")}</p></div>
      {body}
    </SiteLayout>
  );
}
