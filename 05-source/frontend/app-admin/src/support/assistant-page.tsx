/**
 * @file 05-source/frontend/app-admin/src/support/assistant-page.tsx
 * @purpose Cài đặt trợ lý Chapy: máy chủ đã có khoá AI chưa (chỉ trạng thái — khoá không bao giờ hiện), bật/tắt, model Gemini, hướng dẫn thêm cho Chapy, hạn mức câu trả lời mỗi học viên mỗi ngày
 * @exports AssistantPage
 * @reuses @classplay/api-client (getAssistantSettings, adminSetAssistantSettings, toUserMessageKey), form-value, i18n/t
 * @standards SEC-11 (khoá chỉ ở biến môi trường máy chủ), WCAG (nhãn), ADR-0018
 * @change openspec/changes/add-chapy-assistant
 */
import { adminSetAssistantSettings, getAssistantSettings, toUserMessageKey } from "@classplay/api-client";
import { useEffect, useState, type FormEvent, type ReactNode } from "react";
import { field } from "../form-value";
import { t } from "../i18n/t";

interface Loaded { readonly enabled: boolean; readonly model: string; readonly extra: string; readonly dailyQuota: number; readonly aiConfigured: boolean }

/** Trang cài đặt trợ lý. */
export function AssistantPage(): ReactNode {
  const [s, setS] = useState<Loaded | null>(null);
  const [msg, setMsg] = useState("");
  const load = (): void => { void getAssistantSettings().then((r) => { if (r.ok) setS(r.value); }); };
  useEffect(load, []);
  if (!s) return <p className="ad-center" role="status">{t("admin.loading")}</p>;
  const submit = (e: FormEvent<HTMLFormElement>): void => {
    e.preventDefault();
    const d = new FormData(e.currentTarget);
    const body = { enabled: d.get("enabled") === "on", model: field(d, "model").trim(), extra: field(d, "extra"), dailyQuota: Number(field(d, "dailyQuota", "20")) };
    void adminSetAssistantSettings({ body }).then((r) => { setMsg(r.ok ? t("admin.assistant.saved") : t(toUserMessageKey(r.error))); if (r.ok) load(); });
  };
  return (
    <section className="ad-stack" aria-labelledby="ad-assistant-h">
      <h1 id="ad-assistant-h">{t("admin.tab.assistant")}</h1>
      <p className={s.aiConfigured ? "ad-meta" : "ad-error"} data-testid="ai-configured">{t(s.aiConfigured ? "admin.assistant.keyOk" : "admin.assistant.keyMissing")}</p>
      <form className="ad-card ad-form" onSubmit={submit}>
        <label className="ad-check"><input type="checkbox" name="enabled" defaultChecked={s.enabled} /> {t("admin.assistant.enabled")}</label>
        <label>{t("admin.assistant.model")}<input name="model" defaultValue={s.model} pattern="[a-z0-9.\-]{1,60}" required /></label>
        <label>{t("admin.assistant.extra")}<textarea name="extra" defaultValue={s.extra} rows={5} maxLength={2000} className="ad-textarea" /></label>
        <label>{t("admin.assistant.quota")}<input name="dailyQuota" type="number" min={1} max={200} defaultValue={s.dailyQuota} required /></label>
        <p className="ad-meta" role="status">{msg}</p>
        <button type="submit" className="cp-button cp-button--primary">{t("admin.assistant.save")}</button>
      </form>
    </section>
  );
}
