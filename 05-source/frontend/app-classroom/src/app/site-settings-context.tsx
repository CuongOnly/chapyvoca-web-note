/**
 * @file 05-source/frontend/app-classroom/src/app/site-settings-context.tsx
 * @purpose Context cài đặt toàn trang + bản dịch đã xuất bản: giá trị ban đầu từ bản sao, sau lần vẽ đầu nạp lười bộ làm mới (không vào entry), cập nhật khi quản trị đã đổi; băng thông báo bảo trì
 * @exports SiteSettingsProvider, useSiteSettings, useI18nOverrides, MaintenanceBanner
 * @reuses app/site-settings, app/site-settings-refresh (lazy), storage (PreferenceStore)
 * @standards ADR-0013 §3, §6, PERFORMANCE §8 (entry nhỏ), rule 7 (băng bảo trì là chữ thuần)
 * @change openspec/changes/add-translation-manager
 */
import type { SiteSettings } from "@classplay/schemas";
import type { PreferenceStore } from "@classplay/storage";
import { createContext, useContext, useEffect, useState, type ReactNode } from "react";
import { I18N_DEFAULTS, SITE_DEFAULTS, type CachedI18n, type CachedSettings } from "./site-settings";

const SettingsCtx = createContext<SiteSettings>(SITE_DEFAULTS.values);
const I18nCtx = createContext<Readonly<Record<string, string>>>(I18N_DEFAULTS.en);

/** Cung cấp cài đặt + bản dịch; làm mới một lần sau khi vẽ (bỏ qua khi prerender). */
export function SiteSettingsProvider(props: { readonly prefs: PreferenceStore; readonly initial: CachedSettings; readonly i18n: CachedI18n; readonly children: ReactNode }): ReactNode {
  const [settings, setSettings] = useState<CachedSettings>(props.initial);
  const [i18n, setI18n] = useState<CachedI18n>(props.i18n);
  useEffect(() => {
    let alive = true;
    void import("./site-settings-refresh")
      .then((m) => m.refreshSiteSettings(props.prefs, props.initial, props.i18n))
      .then((next) => {
        if (!alive) return;
        if (next.settings) setSettings(next.settings);
        if (next.i18n) setI18n(next.i18n);
      })
      .catch(() => undefined); // không có server (offline / bản tĩnh): giữ bản sao
    return () => { alive = false; };
  }, [props.prefs, props.initial, props.i18n]);
  return <SettingsCtx.Provider value={settings.values}><I18nCtx.Provider value={i18n.en}>{props.children}</I18nCtx.Provider></SettingsCtx.Provider>;
}

/** Cài đặt đang áp dụng. */
export function useSiteSettings(): SiteSettings {
  return useContext(SettingsCtx);
}

/** Bản dịch tiếng Anh đã xuất bản (phủ lên en.json đóng gói). */
export function useI18nOverrides(): Readonly<Record<string, string>> {
  return useContext(I18nCtx);
}

/** Băng thông báo bảo trì (chữ thuần, không HTML). */
export function MaintenanceBanner(): ReactNode {
  const text = useSiteSettings()["content.maintenanceBanner"];
  if (typeof text !== "string" || text.trim() === "") return null;
  return <p className="cp-maintenance" role="status">{text}</p>;
}
