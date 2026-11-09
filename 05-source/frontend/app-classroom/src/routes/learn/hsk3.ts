/**
 * @file 05-source/frontend/app-classroom/src/routes/learn/hsk3.ts
 * @purpose Số liệu chuẩn HSK 3.0 (GF0025-2021 "Tiêu chuẩn trình độ tiếng Trung quốc tế", áp dụng từ 7/2021) theo cấp: bậc, số âm tiết / chữ / từ / điểm ngữ pháp CỘNG DỒN tới cấp đó — dữ liệu tĩnh, không gọi mạng
 * @exports HSK3, Hsk3Level, hsk3Of
 * @reuses schemas (ZhLevel)
 * @standards TS-02 (đọc-chỉ), rule 7 (chữ qua khoá i18n theo bậc/cấp)
 * @change openspec/changes/add-hsk-topic-groups
 */
import type { ZhLevel } from "@classplay/schemas";

/** Một cấp HSK 3.0 (số cộng dồn). */
export interface Hsk3Level {
  readonly level: ZhLevel; readonly band: "so" | "trung" | "cao";
  readonly syllables: number; readonly chars: number; readonly words: number; readonly grammar: number;
}

/** Bảng chuẩn HSK 3.0 (GF0025-2021, số cộng dồn). */
export const HSK3: readonly Hsk3Level[] = [
  { level: "1", band: "so", syllables: 269, chars: 300, words: 500, grammar: 48 },
  { level: "2", band: "so", syllables: 468, chars: 600, words: 1272, grammar: 129 },
  { level: "3", band: "so", syllables: 608, chars: 900, words: 2245, grammar: 210 },
  { level: "4", band: "trung", syllables: 724, chars: 1200, words: 3245, grammar: 286 },
  { level: "5", band: "trung", syllables: 822, chars: 1500, words: 4316, grammar: 357 },
  { level: "6", band: "trung", syllables: 908, chars: 1800, words: 5456, grammar: 424 },
  { level: "7-9", band: "cao", syllables: 1110, chars: 3000, words: 11092, grammar: 572 },
];

/** Số liệu của một cấp. */
export function hsk3Of(level: ZhLevel): Hsk3Level | undefined {
  return HSK3.find((x) => x.level === level);
}
