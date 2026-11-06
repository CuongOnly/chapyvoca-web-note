/**
 * @file 05-source/frontend/app-classroom/src/app/site-settings.ts
 * @purpose Cài đặt toàn trang phía lớp học (ADR-0013 §6): đọc bản sao trong IndexedDB (dùng được offline), mặc định trong code khi chưa có; ánh xạ sang mặc định giao diện + trò chơi bật/tắt
 * @exports CachedSettings, readCachedSettings, writeCachedSettings, siteDefaults, gameEnabled, SITE_DEFAULTS
 * @reuses @classplay/schemas (SiteSettings — chỉ kiểu), storage (PreferenceStore)
 * @standards rule 5 (không gọi mạng trong tiết), ADR-0013 §6, TS-03 (giá trị qua registry Zod)
 * @change openspec/changes/add-admin-console
 */
import type { SiteSettings } from "@classplay/schemas";
import type { PreferenceStore } from "@classplay/storage";

/** Bản sao đã lưu: phiên bản + giá trị. */
export interface CachedSettings { readonly version: number; readonly values: SiteSettings }

/** Chưa từng tải: không giá trị nào → mọi chỗ đọc dùng mặc định của mình (không kéo zod vào entry). */
export const SITE_DEFAULTS: CachedSettings = { version: -1, values: {} };

/** Đọc bản sao (đã kiểm bằng registry lúc ghi); hỏng/thiếu → mặc định; nơi dùng vẫn kiểm kiểu từng giá trị. */
export async function readCachedSettings(prefs: PreferenceStore): Promise<CachedSettings> {
  try {
    const raw = await prefs.get("siteSettings");
    if (typeof raw !== "string") return SITE_DEFAULTS;
    const parsed: unknown = JSON.parse(raw);
    if (typeof parsed !== "object" || parsed === null || !("version" in parsed) || !("values" in parsed)) return SITE_DEFAULTS;
    const values = typeof parsed.values === "object" && parsed.values !== null ? Object.fromEntries(Object.entries(parsed.values)) : {};
    return { version: typeof parsed.version === "number" ? parsed.version : -1, values };
  } catch { return SITE_DEFAULTS; }
}

/** Lưu bản sao. */
export async function writeCachedSettings(prefs: PreferenceStore, s: CachedSettings): Promise<void> {
  await prefs.set("siteSettings", JSON.stringify(s));
}

/** Mặc định giao diện cho lần đầu (tuỳ chọn đã lưu của giáo viên luôn thắng). */
export function siteDefaults(v: SiteSettings): { readonly locale: "vi" | "en"; readonly gradeBand: string; readonly quiet: boolean; readonly englishEnabled: boolean } {
  const englishEnabled = v["look.englishEnabled"] !== false;
  return {
    locale: englishEnabled && v["look.defaultLocale"] === "en" ? "en" : "vi",
    gradeBand: typeof v["look.defaultTheme"] === "string" ? v["look.defaultTheme"] : "g1-2",
    quiet: v["look.quietByDefault"] === true,
    englishEnabled,
  };
}

/** Trò chơi có được bật không (id kebab → khoá games.<camel>.enabled; không có khoá = bật). */
export function gameEnabled(v: SiteSettings, gameId: string): boolean {
  const camel = gameId.replace(/-([a-z])/g, (_m, c: string) => c.toUpperCase());
  return v["games." + camel + ".enabled"] !== false;
}
