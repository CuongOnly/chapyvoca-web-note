/**
 * @file 05-source/frontend/app-admin/src/sign-in/steps.tsx
 * @purpose Hai bước phụ của đăng nhập: nhập mã TOTP 6 số; ghi danh (mã quản trị → khoá bí mật hiện một lần → mã 6 số)
 * @exports TotpStep, EnrolStep, secretOf
 * @reuses i18n/t
 * @standards SEC-01 (khoá chỉ hiện trong state, không lưu), rule 7, MOB (inputmode numeric, autocomplete one-time-code)
 * @change openspec/changes/add-admin-console
 */
import { useState, type FormEvent } from "react";
import { field } from "../form-value";
import { t } from "../i18n/t";

/** Khoá bí mật (base32) trong otpauth URI, để nhập tay vào ứng dụng xác thực. */
export function secretOf(uri: string): string {
  try { return new URL(uri).searchParams.get("secret") ?? ""; } catch { return ""; }
}

/** Ô nhập mã 6 số. */
export function TotpStep({ busy, onCode }: { readonly busy: boolean; readonly onCode: (code: string) => void }) {
  const submit = (e: FormEvent<HTMLFormElement>): void => {
    e.preventDefault();
    onCode(field(new FormData(e.currentTarget), "code").trim());
  };
  return (
    <form onSubmit={submit} className="ad-form">
      <label>{t("admin.signIn.totp")}<input name="code" inputMode="numeric" autoComplete="one-time-code" pattern="[0-9]{6}" maxLength={6} required /></label>
      <button className="cp-button" type="submit" disabled={busy}>{t("admin.signIn.verify")}</button>
    </form>
  );
}

/** Ghi danh: mã quản trị → hiện khoá → mã 6 số. */
export function EnrolStep(p: { readonly busy: boolean; readonly onEnrol: (code: string) => Promise<string | null>; readonly onCode: (code: string) => void }) {
  const [uri, setUri] = useState<string | null>(null);
  const submit = (e: FormEvent<HTMLFormElement>): void => {
    e.preventDefault();
    const code = field(new FormData(e.currentTarget), "enrol").trim().toUpperCase();
    void p.onEnrol(code).then(setUri);
  };
  if (uri === null) {
    return (
      <form onSubmit={submit} className="ad-form">
        <p>{t("admin.enrol.help")}</p>
        <label>{t("admin.enrol.code")}<input name="enrol" autoComplete="off" pattern="[A-Za-z0-9]{4}-[A-Za-z0-9]{4}-[A-Za-z0-9]{4}" required /></label>
        <button className="cp-button" type="submit" disabled={p.busy}>{t("admin.enrol.submit")}</button>
      </form>
    );
  }
  return (
    <div className="ad-form">
      <p>{t("admin.enrol.scan")}</p>
      <p className="ad-secret"><span>{t("admin.enrol.key")}</span><code>{secretOf(uri)}</code></p>
      <a className="cp-button ad-ghost" href={uri}>{t("admin.enrol.open")}</a>
      <TotpStep busy={p.busy} onCode={p.onCode} />
    </div>
  );
}
