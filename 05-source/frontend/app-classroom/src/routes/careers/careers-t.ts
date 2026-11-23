/**
 * @file 05-source/frontend/app-classroom/src/routes/careers/careers-t.ts
 * @purpose Bộ chữ riêng của Học theo nghề (careers/i18n vi/en: tab "Tình huống" + bài tập tình huống) đi cùng chunk khu học — không vào JS của shell; khoá khác (careers.tab.vocab…) rơi về `t` của shell
 * @exports useCareersT
 * @reuses shared/zone-t (useZoneT)
 * @standards rule 7, ADR-0013 §3, PERFORMANCE §3 (ngân sách shell)
 * @change openspec/changes/enrich-career-lessons
 */
import type { Localizer } from "@classplay/contracts";
import { useZoneT } from "../shared/zone-t";
import en from "./i18n/en.json";
import vi from "./i18n/vi.json";

const CATALOG = { vi, en };

/** `t` của Học theo nghề. */
export function useCareersT(): Localizer["t"] {
  return useZoneT(CATALOG);
}
