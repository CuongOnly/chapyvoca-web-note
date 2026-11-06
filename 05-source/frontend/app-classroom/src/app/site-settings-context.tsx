/**
 * @file 05-source/frontend/app-classroom/src/app/site-settings-context.tsx
 * @purpose Context cài đặt toàn trang: giá trị ban đầu từ bản sao, sau lần vẽ đầu nạp lười bộ làm mới (không vào entry), cập nhật khi quản trị đã đổi; băng thông báo bảo trì
 * @exports SiteSettingsProvider, useSiteSettings, MaintenanceBanner
 * @reuses app/site-settings, app/site-settings-refresh (lazy), storage (PreferenceStore)
 * @standards ADR-0013 §6, PERFORMANCE §8 (entry nhỏ), rule 7 (băng bảo trì là nội dung quản trị, hiện dạng chữ thuần)
 * @change openspec/changes/add-admin-console
 */
import type { SiteSettings } from "@classplay/schemas";
import type { PreferenceStore } from "@classplay/storage";
import { createContext, useContext, useEffect, useState, type ReactNode } from "react";
import { SITE_DEFAULTS, type CachedSettings } from "./site-settings";

const Ctx = createContext<SiteSettings>(SITE_DEFAULTS.values);

/** Cung cấp cài đặt; làm mới một lần sau khi vẽ (bỏ qua khi prerender). */
export function SiteSettingsProvider(props: { readonly prefs: PreferenceStore; readonly initial: CachedSettings; readonly children: ReactNode }): ReactNode {
  const [current, setCurrent] = useState<CachedSettings>(props.initial);
  useEffect(() => {
    let alive = true;
    void import("./site-settings-refresh")
      .then((m) => m.refreshSiteSettings(props.prefs, props.initial))
      .then((next) => { if (alive && next) setCurrent(next); })
      .catch(() => undefined); // không có server (offline / bản tĩnh): giữ bản sao
    return () => { alive = false; };
  }, [props.prefs, props.initial]);
  return <Ctx.Provider value={current.values}>{props.children}</Ctx.Provider>;
}

/** Cài đặt đang áp dụng. */
export function useSiteSettings(): SiteSettings {
  return useContext(Ctx);
}

/** Băng thông báo bảo trì (chữ thuần, không HTML). */
export function MaintenanceBanner(): ReactNode {
  const text = useSiteSettings()["content.maintenanceBanner"];
  if (typeof text !== "string" || text.trim() === "") return null;
  return <p className="cp-maintenance" role="status">{text}</p>;
}
