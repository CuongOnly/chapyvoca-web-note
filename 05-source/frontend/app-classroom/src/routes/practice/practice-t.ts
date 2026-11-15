/**
 * @file 05-source/frontend/app-classroom/src/routes/practice/practice-t.ts
 * @purpose Bộ chữ riêng của khu Luyện tập (vi/en đi cùng chunk của trang — không cộng vào ngân sách JS của shell): khoá "practice.*" tra trong bộ này (bản dịch quản trị đã xuất bản vẫn phủ lên), khoá khác rơi về `t` của shell
 * @exports usePracticeT
 * @reuses engine-kit (createLocalizer), app/shell-context (useShell), app/site-settings-context (useI18nOverrides)
 * @standards rule 7 (khoá i18n, vi mặc định), ADR-0013 §3 (bản xuất bản phủ lên bản đóng gói)
 * @change openspec/changes/add-practice-translate
 */
import type { Localizer } from "@classplay/contracts";
import { createLocalizer } from "@classplay/engine-kit";
import { useMemo } from "react";
import { useShell } from "../../app/shell-context";
import { useI18nOverrides } from "../../app/site-settings-context";
import en from "./i18n/en.json";
import vi from "./i18n/vi.json";

const CATALOG = { vi, en };

/** `t` của khu Luyện tập. */
export function usePracticeT(): Localizer["t"] {
  const { state, t: shellT } = useShell();
  const overrides = useI18nOverrides();
  return useMemo<Localizer["t"]>(() => {
    const zone = createLocalizer(state.locale, { catalog: CATALOG, overrides: { en: overrides } });
    return (key, params) => (Object.hasOwn(vi, key) ? zone.t(key, params) : shellT(key, params));
  }, [state.locale, overrides, shellT]);
}
