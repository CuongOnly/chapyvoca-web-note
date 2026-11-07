/**
 * @file 05-source/shared/domain/src/srs/streak.ts
 * @purpose Chuỗi ngày học liên tiếp tính đến hôm nay (hoặc hôm qua — chưa học hôm nay vẫn giữ chuỗi), từ danh sách khoá ngày "YYYY-MM-DD" (giờ địa phương do app tính)
 * @exports streakDays, previousDay
 * @reuses -
 * @standards CC-04 (ngày truyền vào), ADR-0015
 * @change openspec/changes/zh-learning
 */

const DAY_MS = 86_400_000;

/** Ngày trước của khoá "YYYY-MM-DD" (lịch Gregory, theo UTC để không lệch múi giờ). */
export function previousDay(day: string): string {
  const t = Date.parse(`${day}T00:00:00Z`);
  return Number.isFinite(t) ? new Date(t - DAY_MS).toISOString().slice(0, "YYYY-MM-DD".length) : "";
}

/** Số ngày liên tiếp có học, kết thúc hôm nay hoặc hôm qua. */
export function streakDays(days: Iterable<string>, today: string): number {
  const set = new Set(days);
  let cursor = set.has(today) ? today : previousDay(today);
  let n = 0;
  while (set.has(cursor)) { n += 1; cursor = previousDay(cursor); }
  return n;
}
