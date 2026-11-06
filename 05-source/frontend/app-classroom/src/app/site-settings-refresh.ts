/**
 * @file 05-source/frontend/app-classroom/src/app/site-settings-refresh.ts
 * @purpose Làm mới khi mở app (nạp lười, ngoài entry): MỘT yêu cầu phiên bản nhỏ; chỉ tải cài đặt / bản dịch nào có phiên bản đổi; lỗi mạng/không có server = giữ bản sao
 * @exports Refreshed, refreshSiteSettings
 * @reuses api-client (getPublicVersion, getSiteSettings, getI18n), app/site-settings
 * @standards ADR-0013 §3, §6 (không thăm dò, không gọi trong tiết), rule 5, SEC-01
 * @change openspec/changes/add-translation-manager
 */
import { getI18n, getPublicVersion, getSiteSettings } from "@classplay/api-client";
import { resolveSettings } from "@classplay/schemas";
import type { PreferenceStore } from "@classplay/storage";
import { writeCachedI18n, writeCachedSettings, type CachedI18n, type CachedSettings } from "./site-settings";

/** Những gì đã đổi (null = giữ nguyên). */
export interface Refreshed { readonly settings: CachedSettings | null; readonly i18n: CachedI18n | null }

const NOTHING: Refreshed = { settings: null, i18n: null };

/** Tải lại cài đặt nếu phiên bản đổi. */
async function freshSettings(prefs: PreferenceStore, version: number): Promise<CachedSettings | null> {
  const s = await getSiteSettings();
  if (!s.ok) return null;
  const next: CachedSettings = { version, values: resolveSettings(s.value.values) };
  await writeCachedSettings(prefs, next).catch(() => undefined); // IndexedDB bị chặn: vẫn dùng trong phiên này
  return next;
}

/** Tải lại bản dịch nếu phiên bản đổi. */
async function freshI18n(prefs: PreferenceStore, version: number): Promise<CachedI18n | null> {
  const r = await getI18n();
  if (!r.ok) return null;
  const next: CachedI18n = { version, en: r.value.en };
  await writeCachedI18n(prefs, next).catch(() => undefined);
  return next;
}

/** Làm mới theo phiên bản. */
export async function refreshSiteSettings(prefs: PreferenceStore, cached: CachedSettings, i18n: CachedI18n): Promise<Refreshed> {
  if (!navigator.onLine) return NOTHING;
  const v = await getPublicVersion();
  if (!v.ok) return NOTHING;
  const [settings, translations] = await Promise.all([
    v.value.settings === cached.version ? null : freshSettings(prefs, v.value.settings),
    v.value.i18n === i18n.version ? null : freshI18n(prefs, v.value.i18n),
  ]);
  return { settings, i18n: translations };
}
