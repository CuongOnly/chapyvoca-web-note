/**
 * @file 05-source/frontend/app-classroom/src/features/cloud-sync/sign-in-form.tsx
 * @purpose Đăng nhập giáo viên trong thẻ đồng bộ: email + mật khẩu → mã TOTP. KHÔNG ghi danh TOTP ở đây (màn lớp học có thể đang chiếu): tài khoản chưa bật TOTP được hướng sang /admin/ trên máy cá nhân
 * @exports SignInForm
 * @reuses api-client (signIn, verifyTotp, toUserMessageKey), app/shell-context
 * @standards SEC-01, SEC-02 (không bí mật trên màn có thể chiếu), spec accounts (TOTP bắt buộc), rule 7, MOB
 * @change openspec/changes/sync-v1
 */
import { signIn, toUserMessageKey, verifyTotp } from "@classplay/api-client";
import { useState, type FormEvent, type ReactNode } from "react";
import { useShell } from "../../app/shell-context";

type Step = "password" | "totp" | "enrolElsewhere";

/** Ô của FormData dạng chuỗi (không cắt khoảng trắng: mật khẩu giữ nguyên như người dùng gõ). */
const field = (d: FormData, name: string): string => { const v = d.get(name); return typeof v === "string" ? v : ""; };

/** Biểu mẫu đăng nhập; onDone khi đã có phiên đủ TOTP. */
export function SignInForm({ onDone, disabled }: { readonly onDone: () => void; readonly disabled: boolean }): ReactNode {
  const { t } = useShell();
  const [step, setStep] = useState<Step>("password");
  const [error, setError] = useState("");
  const fail = (status: number, key: string): void => { setError(t(status === 401 ? "sync.signInFailed" : toUserMessageKey({ status, errorKey: key }))); };
  const submit = (e: FormEvent<HTMLFormElement>): void => {
    e.preventDefault();
    const d = new FormData(e.currentTarget);
    setError("");
    if (step === "password") {
      void signIn(field(d, "email").trim(), field(d, "password")).then((r) => {
        if (!r.ok) { fail(r.error.status, r.error.errorKey); return; }
        if (r.value === "done") onDone(); else setStep(r.value === "totp" ? "totp" : "enrolElsewhere");
      });
    } else {
      void verifyTotp(field(d, "code").trim()).then((r) => { if (r.ok) onDone(); else fail(r.error.status, r.error.errorKey); });
    }
  };
  if (step === "enrolElsewhere") return <p>{t("sync.enrolElsewhere")}</p>;
  return (
    <form className="cp-stack" onSubmit={submit}>
      {step === "password" ? <>
        <label className="sync-field">{t("sync.email")}<input name="email" type="email" autoComplete="username" required /></label>
        <label className="sync-field">{t("sync.password")}<input name="password" type="password" autoComplete="current-password" required minLength={12} /></label>
      </> : <label className="sync-field">{t("sync.totp")}<input name="code" inputMode="numeric" autoComplete="one-time-code" pattern="[0-9]{6}" maxLength={6} required /></label>}
      <button type="submit" className="cp-button cp-button--primary" disabled={disabled}>{t(step === "password" ? "sync.signIn" : "sync.confirm")}</button>
      <p className="sync-error" role="alert">{error}</p>
    </form>
  );
}
