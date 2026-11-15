/**
 * @file 05-source/frontend/app-classroom/src/routes/practice/practice-t.ts
 * @purpose Bộ chữ riêng của khu Luyện tập (khoá "practice.*", vi/en đi cùng chunk zone-practice — không vào JS của shell); khoá khác rơi về `t` của shell
 * @exports usePracticeT
 * @reuses shared/zone-t (useZoneT)
 * @standards rule 7, ADR-0013 §3
 * @change openspec/changes/add-practice-translate
 */
import type { Localizer } from "@classplay/contracts";
import { useZoneT } from "../shared/zone-t";
import en from "./i18n/en.json";
import vi from "./i18n/vi.json";

const CATALOG = { vi, en };

/** `t` của khu Luyện tập. */
export function usePracticeT(): Localizer["t"] {
  return useZoneT(CATALOG);
}
