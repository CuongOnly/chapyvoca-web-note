/**
 * @file 05-source/shared/domain/src/zh/access-rules.ts
 * @purpose Luật mở nội dung (thuần, dùng chung app + máy chủ — owner 2026-11-19): (1) bán gói theo cài đặt quản trị — "scheduled" mở bán từ ngày đặt (mặc định 30 ngày sau phát hành), "free" không bao giờ bán (dùng thoải mái), "open" bán ngay; khi CHƯA bán mọi người được mở HSK 3+; (2) học lên theo tiến độ — HSK 1–3 luôn mở, HSK 4 cần xong ≥ N% HSK 3, HSK 5 cần ≥ N% HSK 4… (N = 0 → tắt luật)
 * @exports SALE_MODES, SaleMode, isSaleOpen, saleOpensAt, PROGRESS_LEVELS, previousLevelOf, isLevelReachable, DEFAULT_UNLOCK_PERCENT
 * @reuses -
 * @standards CC-01 (thuần, có test), SEC-04 (máy chủ dùng cùng luật bán gói)
 * @change openspec/changes/add-launch-access
 */

/** Chế độ bán gói. */
export const SALE_MODES = ["scheduled", "free", "open"] as const;
/** Một chế độ bán gói. */
export type SaleMode = (typeof SALE_MODES)[number];

/** Phần trăm hoàn thành cấp trước để lên cấp sau (mặc định). */
export const DEFAULT_UNLOCK_PERCENT = 70;
const VN_OFFSET = "+07:00";
const DAY = /^\d{4}-\d{2}-\d{2}$/u;

/** Thời điểm mở bán (00:00 giờ Việt Nam của ngày đặt); ngày sai → null. */
export function saleOpensAt(day: unknown): Date | null {
  if (typeof day !== "string" || !DAY.test(day)) return null;
  const d = new Date(`${day}T00:00:00${VN_OFFSET}`);
  return Number.isNaN(d.getTime()) ? null : d;
}

/** Gói đang được bán chưa (theo cài đặt "billing.saleMode" + "billing.saleOpensAt"). Thiếu/sai cài đặt → coi như hẹn ngày; ngày sai → chưa bán. */
export function isSaleOpen(settings: Readonly<Record<string, unknown>>, now: Date): boolean {
  const mode = settings["billing.saleMode"];
  if (mode === "open") return true;
  if (mode === "free") return false;
  const at = saleOpensAt(settings["billing.saleOpensAt"]);
  return at !== null && now.getTime() >= at.getTime();
}

/** Các cấp theo thứ tự học (cấp đầu luôn mở tới HSK 3). */
export const PROGRESS_LEVELS: readonly string[] = ["1", "2", "3", "4", "5", "6", "7-9"];
const ALWAYS_OPEN = new Set(["1", "2", "3"]);

/** Cấp phải học trước (null = luôn mở). */
export function previousLevelOf(level: string): string | null {
  if (ALWAYS_OPEN.has(level)) return null;
  const i = PROGRESS_LEVELS.indexOf(level);
  return i > 0 ? (PROGRESS_LEVELS.at(i - 1) ?? null) : null;
}

/** Học được cấp này chưa: cấp trước đã xong ≥ `percent`% (percent ≤ 0 → luôn được). */
export function isLevelReachable(level: string, percentDone: (level: string) => number, percent: number): boolean {
  const prev = previousLevelOf(level);
  return percent <= 0 || prev === null || percentDone(prev) >= percent;
}
