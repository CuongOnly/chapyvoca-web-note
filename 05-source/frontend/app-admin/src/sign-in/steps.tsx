/**
 * @file 05-source/frontend/app-admin/src/sign-in/steps.tsx
 * @purpose Hai bước phụ của đăng nhập: nhập mã TOTP 6 số; ghi danh (mã quản trị → hướng dẫn từng bước thêm khoá vào Google/Microsoft Authenticator + khoá chia nhóm có nút sao chép → mã 6 số)
 * @exports TotpStep, EnrolStep, secretOf, groupKey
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

/** Khoá chia nhóm 4 ký tự cho dễ đọc / gõ (chỉ để hiển thị; sao chép vẫn là khoá liền). */
export const groupKey = (key: string): string => key.replace(/(.{4})/gu, "$1 ").trim();

/** Khoá bí mật + nút sao chép (báo "Đã sao chép"). */
function SecretKey({ secret }: { readonly secret: string }) {
  const [copied, setCopied] = useState(false);
  const copy = (): void => { void navigator.clipboard.writeText(secret).then(() => { setCopied(true); }, () => { setCopied(false); }); };
  return (
    <div className="ad-secret">
      <span>{t("admin.enrol.key")}</span>
      <code data-testid="enrol-secret">{groupKey(secret)}</code>
      <button type="button" className="cp-button" onClick={copy} data-testid="enrol-copy">{t(copied ? "admin.enrol.copied" : "admin.enrol.copy")}</button>
    </div>
  );
}

/** Hướng dẫn từng bước thêm khoá vào ứng dụng xác thực trên điện thoại. */
function EnrolGuide({ uri }: { readonly uri: string }) {
  return (
    <div className="ad-form ad-guide" data-testid="enrol-guide">
      <p className="ad-guide__lead">{t("admin.enrol.guide.lead")}</p>
      <ol className="ad-steps">
        <li>{t("admin.enrol.guide.s1")}</li>
        <li>{t("admin.enrol.guide.s2")}</li>
        <li>{t("admin.enrol.guide.s3")}<SecretKey secret={secretOf(uri)} /></li>
        <li>{t("admin.enrol.guide.s4")}</li>
        <li>{t("admin.enrol.guide.s5")}</li>
      </ol>
      <p className="ad-tip">{t("admin.enrol.guide.phone")} <a href={uri}>{t("admin.enrol.open")}</a></p>
      <p className="ad-tip">{t("admin.enrol.guide.wrong")}</p>
      <p className="ad-tip ad-tip--warn">{t("admin.enrol.guide.private")}</p>
    </div>
  );
}

/** Ghi danh: mã quản trị → hướng dẫn + khoá → mã 6 số. */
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
        <p className="ad-tip">{t("admin.enrol.where")}</p>
        <label>{t("admin.enrol.code")}<input name="enrol" autoComplete="off" placeholder="XXXX-XXXX-XXXX" pattern="[A-Za-z0-9]{4}-[A-Za-z0-9]{4}-[A-Za-z0-9]{4}" required /></label>
        <button className="cp-button" type="submit" disabled={p.busy}>{t("admin.enrol.submit")}</button>
      </form>
    );
  }
  return (
    <div className="ad-form">
      <EnrolGuide uri={uri} />
      <TotpStep busy={p.busy} onCode={p.onCode} />
    </div>
  );
}
