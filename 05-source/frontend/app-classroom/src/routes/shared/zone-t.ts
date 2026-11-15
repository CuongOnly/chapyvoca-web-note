/**
 * @file 05-source/frontend/app-classroom/src/routes/shared/zone-t.ts
 * @purpose Bộ chữ riêng theo khu (vi/en đi cùng chunk của khu — không cộng vào ngân sách JS của shell): khoá có trong bộ của khu thì tra ở đó (bản dịch quản trị đã xuất bản vẫn phủ lên), khoá khác rơi về `t` của shell; một hàm cho mọi khu (Luyện tập, ghi chú HSK 3.0…)
 * @exports ZoneCatalog, useZoneT
 * @reuses engine-kit (createLocalizer), app/shell-context (useShell), app/site-settings-context (useI18nOverrides)
 * @standards rule 7 (khoá i18n, vi mặc định), ADR-0013 §3 (bản xuất bản phủ lên bản đóng gói; công cụ danh mục tự tìm mọi cặp vi/en.json)
 * @change openspec/changes/add-practice-translate
 */
import type { Localizer } from "@classplay/contracts";
import { createLocalizer } from "@classplay/engine-kit";
import { useMemo } from "react";
import { useShell } from "../../app/shell-context";
import { useI18nOverrides } from "../../app/site-settings-context";

/** Bộ chữ của một khu. */
export interface ZoneCatalog { readonly vi: Readonly<Record<string, string>>; readonly en: Readonly<Record<string, string>> }

/** `t` của một khu. */
export function useZoneT(catalog: ZoneCatalog): Localizer["t"] {
  const { state, t: shellT } = useShell();
  const overrides = useI18nOverrides();
  return useMemo<Localizer["t"]>(() => {
    const zone = createLocalizer(state.locale, { catalog, overrides: { en: overrides } });
    return (key, params) => (Object.hasOwn(catalog.vi, key) ? zone.t(key, params) : shellT(key, params));
  }, [state.locale, overrides, shellT, catalog]);
}
