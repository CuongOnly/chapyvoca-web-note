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

/** Các cấp theo thứ tự học (mặc định luôn mở tới HSK 3; nếu học viên chọn trình độ hiện tại L thì mở tới L + 1). */
export const PROGRESS_LEVELS: readonly string[] = ["1", "2", "3", "4", "5", "6", "7-9"];
const DEFAULT_OPEN_INDEX = 2; // chỉ mục của HSK 3

/** Tuỳ chọn cổng tiến độ theo hồ sơ học viên và cài đặt quản trị. */
export interface LevelGateOptions {
  readonly startLevel?: string | null;
  readonly enabled?: boolean;
}

/** Chỉ mục cao nhất được mở sẵn không cần cổng tiến độ (tối thiểu HSK 3; chọn HSK 3 → mở tới HSK 4). */
export function openUpToIndex(startLevel?: string | null): number {
  const maxIndex = PROGRESS_LEVELS.length - 1;
  if (!startLevel) return DEFAULT_OPEN_INDEX;
  const idx = PROGRESS_LEVELS.indexOf(startLevel);
  if (idx < 0) return DEFAULT_OPEN_INDEX;
  return Math.min(maxIndex, Math.max(DEFAULT_OPEN_INDEX, idx + 1));
}

/** Cấp phải học trước (null = luôn mở theo trình độ hiện tại). */
export function previousLevelOf(level: string, startLevel?: string | null): string | null {
  const i = PROGRESS_LEVELS.indexOf(level);
  if (i <= openUpToIndex(startLevel)) return null;
  return PROGRESS_LEVELS.at(i - 1) ?? null;
}

/** Học được cấp này chưa: cấp trước đã xong ≥ `percent`% (tắt hoặc percent ≤ 0 → luôn được). */
export function isLevelReachable(
  level: string,
  percentDone: (level: string) => number,
  percent: number,
  options?: LevelGateOptions,
): boolean {
  if (options?.enabled === false || percent <= 0) return true;
  const prev = previousLevelOf(level, options?.startLevel);
  return prev === null || percentDone(prev) >= percent;
}
