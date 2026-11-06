/**
 * @file 05-source/frontend/app-admin/src/sign-in/sign-in.tsx
 * @purpose Màn hình đăng nhập quản trị: mật khẩu → mã TOTP, hoặc tài khoản mới → ghi danh TOTP bằng mã quản trị cấp (hiện khoá một lần) → mã TOTP
 * @exports SignIn
 * @reuses api-client (signIn, verifyTotp, enableTotp, toUserMessageKey), sign-in/steps, form-value
 * @standards SEC-01 (mật khẩu/mã chỉ ở state, không lưu), UX-01, MOB-01…12 (mục tiêu ≥ 48 px), rule 7
 * @change openspec/changes/add-admin-console
 */
import { enableTotp, signIn, toUserMessageKey, verifyTotp, type ApiError } from "@classplay/api-client";
import { useState, type FormEvent } from "react";
import { field } from "../form-value";
import { t } from "../i18n/t";
import { EnrolStep, TotpStep } from "./steps";

type Step = { readonly kind: "password" } | { readonly kind: "totp" } | { readonly kind: "enrol"; readonly password: string };

/** Khoá lỗi hiển thị (sai mật khẩu = một câu chung, không lộ tài khoản có tồn tại). */
const messageOf = (e: ApiError): string => t(e.status === 401 ? "error.signIn" : toUserMessageKey(e));

/** Ô email + mật khẩu. */
function PasswordStep({ busy, onSubmit }: { readonly busy: boolean; readonly onSubmit: (email: string, password: string) => void }) {
  const submit = (e: FormEvent<HTMLFormElement>): void => {
    e.preventDefault();
    const d = new FormData(e.currentTarget);
    onSubmit(field(d, "email"), field(d, "password"));
  };
  return (
    <form onSubmit={submit} className="ad-form">
      <label>{t("admin.signIn.email")}<input name="email" type="email" autoComplete="username" required /></label>
      <label>{t("admin.signIn.password")}<input name="password" type="password" autoComplete="current-password" required minLength={12} /></label>
      <button className="cp-button" type="submit" disabled={busy}>{t("admin.signIn.submit")}</button>
    </form>
  );
}

/** Trạng thái + các hành động của luồng đăng nhập. */
function useSignInFlow(onDone: () => void) {
  const [step, setStep] = useState<Step>({ kind: "password" });
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const run = (fn: () => Promise<void>): void => { setBusy(true); setError(""); void fn().finally(() => { setBusy(false); }); };
  const onPassword = (email: string, password: string): void => { run(async () => {
    const r = await signIn(email, password);
    if (!r.ok) { setError(messageOf(r.error)); return; }
    if (r.value === "done") onDone(); else setStep(r.value === "totp" ? { kind: "totp" } : { kind: "enrol", password });
  }); };
  const onCode = (code: string): void => { run(async () => {
    const r = await verifyTotp(code);
    if (r.ok) onDone(); else setError(messageOf(r.error));
  }); };
  const onEnrol = async (code: string): Promise<string | null> => {
    if (step.kind !== "enrol") return null;
    const r = await enableTotp(step.password, code);
    if (!r.ok) { setError(t(toUserMessageKey(r.error))); return null; }
    return r.value;
  };
  return { step, error, busy, onPassword, onCode, onEnrol };
}

/** Đăng nhập; gọi onDone khi đã có phiên đủ TOTP. */
export function SignIn({ onDone }: { readonly onDone: () => void }) {
  const f = useSignInFlow(onDone);
  return (
    <main className="ad-signin">
      <section className="cp-card ad-signin-card" aria-labelledby="ad-signin-title">
        <h1 id="ad-signin-title">{t(f.step.kind === "enrol" ? "admin.enrol.title" : "admin.signIn.title")}</h1>
        {f.step.kind === "password" && <PasswordStep busy={f.busy} onSubmit={f.onPassword} />}
        {f.step.kind === "totp" && <TotpStep busy={f.busy} onCode={f.onCode} />}
        {f.step.kind === "enrol" && <EnrolStep busy={f.busy} onEnrol={f.onEnrol} onCode={f.onCode} />}
        <p className="ad-error" role="alert" aria-live="polite">{f.error}</p>
      </section>
    </main>
  );
}
