/**
 * @file 05-source/frontend/app-classroom/src/routes/support/support-t.ts
 * @purpose Bộ chữ riêng của trang Hỏi đáp (support/i18n vi/en) đi cùng chunk khu học — không vào JS của shell; khoá khác (support.fab, support.title, league.*…) rơi về `t` của shell
 * @exports useSupportT
 * @reuses shared/zone-t (useZoneT)
 * @standards rule 7, ADR-0013 §3, PERFORMANCE §3 (ngân sách shell)
 * @change openspec/changes/add-support-rating
 */
import type { Localizer } from "@classplay/contracts";
import { useZoneT } from "../shared/zone-t";
import en from "./i18n/en.json";
import vi from "./i18n/vi.json";

const CATALOG = { vi, en };

/** `t` của trang Hỏi đáp. */
export function useSupportT(): Localizer["t"] {
  return useZoneT(CATALOG);
}
