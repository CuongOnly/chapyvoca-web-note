/**
 * @file 05-source/frontend/app-admin/src/i18n/t.ts
 * @purpose Từ điển console quản trị qua localizer của engine-kit; luôn tiếng Việt (bản en chỉ để kiểm tra đủ khoá)
 * @exports t, locale
 * @reuses engine-kit (createLocalizer)
 * @standards rule 7 (chữ hiển thị qua khoá), i18n spec
 * @change openspec/changes/add-admin-console
 */
import { createLocalizer } from "@classplay/engine-kit";
import en from "./en.json";
import vi from "./vi.json";

/** Ngôn ngữ đang dùng: console quản trị LUÔN tiếng Việt (owner 2026-11-18: "toàn bộ đều là tiếng việt") — trình duyệt để tiếng Anh cũng không đổi; bản en giữ lại để kiểm tra đủ khoá. */
export const locale: "vi" | "en" = "vi";
const localizer = createLocalizer(locale, { catalog: { vi, en } });

/** Dịch một khoá. */
export function t(key: string, params?: Readonly<Record<string, string | number>>): string {
  return localizer.t(key, params);
}
