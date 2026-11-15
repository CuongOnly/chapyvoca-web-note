/**
 * @file 05-source/frontend/app-classroom/src/routes/learn/learn-t.ts
 * @purpose Bộ chữ riêng của Góc học tập (learn/i18n vi/en: ghi chú HSK 3.0, gợi ý thẻ Luyện dịch…) đi cùng chunk khu học — không vào JS của shell; khoá khác rơi về `t` của shell
 * @exports useLearnT
 * @reuses shared/zone-t (useZoneT)
 * @standards rule 7, ADR-0013 §3
 * @change openspec/changes/add-practice-translate
 */
import type { Localizer } from "@classplay/contracts";
import { useZoneT } from "../shared/zone-t";
import en from "./i18n/en.json";
import vi from "./i18n/vi.json";

const CATALOG = { vi, en };

/** `t` của Góc học tập. */
export function useLearnT(): Localizer["t"] {
  return useZoneT(CATALOG);
}
