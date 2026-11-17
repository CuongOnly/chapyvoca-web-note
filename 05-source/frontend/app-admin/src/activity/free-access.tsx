/**
 * @file 05-source/frontend/app-admin/src/activity/free-access.tsx
 * @purpose Ô "Gói" của một học viên trong bảng người dùng: hiện Miễn phí / dùng đến ngày / chưa có gói; nút bật "Dùng miễn phí" (nhập lý do, bắt buộc) hoặc tắt — máy chủ kiểm quyền quản trị + ghi nhật ký
 * @exports FreeAccessCell
 * @reuses api-client (setFreeAccess, toUserMessageKey), form-value, i18n/t
 * @standards SEC-04, UX (một hành động, xác nhận bằng lý do), WCAG (nhãn, role=alert), ADR-0019 §7
 * @change openspec/changes/add-paywall
 */
import { setFreeAccess, toUserMessageKey } from "@classplay/api-client";
import { useState, type FormEvent } from "react";
import { field } from "../form-value";
import { t } from "../i18n/t";

const MIN_REASON = 3;

/** "2027-02-16" → "16/02/2027". */
const day = (d: string): string => d.split("-").reverse().join("/");

/** Ô gói + công tắc miễn phí (chỉ học viên). */
export function FreeAccessCell({ userKey, role, free, accessLastDay }: { readonly userKey: string; readonly role: string; readonly free: boolean; readonly accessLastDay: string | null }) {
  const [on, setOn] = useState(free);
  const [asking, setAsking] = useState(false);
  const [error, setError] = useState("");
  const send = (next: boolean, reason: string): void => {
    void setFreeAccess({ body: { user: userKey, on: next, reason } }).then((r) => {
      if (!r.ok) { setError(t(toUserMessageKey(r.error))); return; }
      setOn(r.value.free); setAsking(false); setError("");
    });
  };
  const submit = (e: FormEvent<HTMLFormElement>): void => {
    e.preventDefault();
    const reason = field(new FormData(e.currentTarget), "reason").trim();
    if (reason.length >= MIN_REASON) send(true, reason);
  };
  const status = on ? <strong className="ad-free">🎁 {t("admin.free.on")}</strong> : accessLastDay ? <span>{t("admin.free.until", { day: day(accessLastDay) })}</span> : <span className="ad-muted">{t("admin.free.none")}</span>;
  if (role !== "learner") return <td>—</td>;
  return (
    <td>
      {status}{" "}
      {on ? <button type="button" className="cp-button ad-small" onClick={() => { send(false, ""); }}>{t("admin.free.turnOff")}</button>
        : !asking && <button type="button" className="cp-button ad-small" onClick={() => { setAsking(true); }}>{t("admin.free.turnOn")}</button>}
      {asking && (
        <form className="ad-inline" onSubmit={submit}>
          <label>{t("admin.free.reason")}<input name="reason" required minLength={MIN_REASON} maxLength={200} autoFocus /></label>
          <button type="submit" className="cp-button">{t("admin.free.save")}</button>
          <button type="button" className="cp-button" onClick={() => { setAsking(false); }}>{t("admin.free.cancel")}</button>
        </form>
      )}
      {error ? <p className="ad-error" role="alert">{error}</p> : null}
    </td>
  );
}
