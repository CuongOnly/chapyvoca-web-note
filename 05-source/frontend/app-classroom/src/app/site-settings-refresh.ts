/**
 * @file 05-source/frontend/app-classroom/src/app/site-settings-refresh.ts
 * @purpose Làm mới cài đặt khi mở app (nạp lười, ngoài entry): MỘT yêu cầu phiên bản nhỏ; chỉ tải cài đặt khi phiên bản đổi; lỗi mạng/không có server = giữ bản sao
 * @exports refreshSiteSettings
 * @reuses api-client (getPublicVersion, getSiteSettings), app/site-settings
 * @standards ADR-0013 §6 (không thăm dò, không gọi trong tiết), rule 5, SEC-01
 * @change openspec/changes/add-admin-console
 */
import { getPublicVersion, getSiteSettings } from "@classplay/api-client";
import { resolveSettings } from "@classplay/schemas";
import type { PreferenceStore } from "@classplay/storage";
import { writeCachedSettings, type CachedSettings } from "./site-settings";

/** Trả cài đặt mới nếu đã đổi (và đã lưu), null nếu không đổi / offline / lỗi. */
export async function refreshSiteSettings(prefs: PreferenceStore, cached: CachedSettings): Promise<CachedSettings | null> {
  if (!navigator.onLine) return null;
  const v = await getPublicVersion();
  if (!v.ok || v.value.settings === cached.version) return null;
  const s = await getSiteSettings();
  if (!s.ok) return null;
  const next: CachedSettings = { version: v.value.settings, values: resolveSettings(s.value.values) };
  await writeCachedSettings(prefs, next).catch(() => undefined); // IndexedDB bị chặn: vẫn dùng trong phiên này
  return next;
}
