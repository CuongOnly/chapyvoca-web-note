/**
 * @file 05-source/frontend/app-classroom/src/features/cloud-sync/sign-in-form.tsx
 * @purpose Đăng nhập giáo viên ngay trong thẻ đồng bộ: email + mật khẩu → mã TOTP, hoặc tài khoản mới → mã ghi danh của quản trị → khoá xác thực → mã TOTP. Mật khẩu chỉ ở state, không lưu
 * @exports SignInForm
 * @reuses api-client (signIn, verifyTotp, enableTotp, toUserMessageKey), app/shell-context
 * @standards SEC-01 (không lưu bí mật), spec accounts (TOTP bắt buộc), rule 7, MOB (ô ≥ 48 px)
 * @change openspec/changes/sync-v1
 */
import { enableTotp, signIn, toUserMessageKey, verifyTotp } from "@classplay/api-client";
import { useState, type FormEvent, type ReactNode } from "react";
import { useShell } from "../../app/shell-context";

type Step = "password" | "totp" | "enrol" | "key";

/** Ô của FormData dạng chuỗi. */
const field = (d: FormData, name: string): string => { const v = d.get(name); return typeof v === "string" ? v.trim() : ""; };

/** Biểu mẫu đăng nhập; onDone khi đã có phiên đủ TOTP. */
export function SignInForm({ onDone }: { readonly onDone: () => void }): ReactNode {
  const { t } = useShell();
  const [step, setStep] = useState<Step>("password");
  const [password, setPassword] = useState("");
  const [secret, setSecret] = useState("");
  const [error, setError] = useState("");
  const fail = (status: number, key: string): void => { setError(t(status === 401 ? "sync.signInFailed" : toUserMessageKey({ status, errorKey: key }))); };
  const submit = (e: FormEvent<HTMLFormElement>): void => {
    e.preventDefault();
    const d = new FormData(e.currentTarget);
    setError("");
    if (step === "password") {
      const pw = field(d, "password");
      void signIn(field(d, "email"), pw).then((r) => { if (!r.ok) { fail(r.error.status, r.error.errorKey); return; } setPassword(pw); if (r.value === "done") onDone(); else setStep(r.value === "totp" ? "totp" : "enrol"); });
    } else if (step === "enrol") {
      void enableTotp(password, field(d, "enrol").toUpperCase()).then((r) => { if (!r.ok) { fail(r.error.status, r.error.errorKey); return; } setSecret(new URL(r.value).searchParams.get("secret") ?? ""); setStep("key"); });
    } else {
      void verifyTotp(field(d, "code")).then((r) => { if (r.ok) { setPassword(""); onDone(); } else fail(r.error.status, r.error.errorKey); });
    }
  };
  return (
    <form className="cp-stack" onSubmit={submit}>
      {step === "password" && <>
        <label className="sync-field">{t("sync.email")}<input name="email" type="email" autoComplete="username" required /></label>
        <label className="sync-field">{t("sync.password")}<input name="password" type="password" autoComplete="current-password" required minLength={12} /></label>
      </>}
      {step === "enrol" && <label className="sync-field">{t("sync.enrolCode")}<input name="enrol" autoComplete="off" required /></label>}
      {step === "key" && <p className="sync-key">{t("sync.addKey")} <code>{secret}</code></p>}
      {(step === "totp" || step === "key") && <label className="sync-field">{t("sync.totp")}<input name="code" inputMode="numeric" autoComplete="one-time-code" pattern="[0-9]{6}" maxLength={6} required /></label>}
      <button type="submit" className="cp-button cp-button--primary">{t(step === "password" ? "sync.signIn" : "sync.confirm")}</button>
      <p className="sync-error" role="alert">{error}</p>
    </form>
  );
}
