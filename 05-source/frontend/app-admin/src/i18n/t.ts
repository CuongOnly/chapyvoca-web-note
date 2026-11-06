/**
 * @file 05-source/frontend/app-admin/src/i18n/t.ts
 * @purpose Từ điển console quản trị (vi mặc định, en) qua localizer của engine-kit; ngôn ngữ theo trình duyệt
 * @exports t, locale
 * @reuses engine-kit (createLocalizer)
 * @standards rule 7 (chữ hiển thị qua khoá), i18n spec
 * @change openspec/changes/add-admin-console
 */
import { createLocalizer } from "@classplay/engine-kit";
import en from "./en.json";
import vi from "./vi.json";

/** Ngôn ngữ đang dùng. */
export const locale: "vi" | "en" = navigator.language.toLowerCase().startsWith("en") ? "en" : "vi";
const localizer = createLocalizer(locale, { catalog: { vi, en } });

/** Dịch một khoá. */
export function t(key: string, params?: Readonly<Record<string, string | number>>): string {
  return localizer.t(key, params);
}
