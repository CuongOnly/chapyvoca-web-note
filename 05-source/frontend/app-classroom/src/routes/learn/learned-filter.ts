/**
 * @file 05-source/frontend/app-classroom/src/routes/learn/learned-filter.ts
 * @purpose Phân loại mục học theo tiến độ người học (thuần, test được): chưa học (chưa từng trả lời đúng), đã học (đúng ≥ 1 lần ở bất kỳ đâu), cần ôn (đã học nhưng lần gần nhất sai / đến hạn), đã thuộc; đếm theo trạng thái + lọc danh sách
 * @exports LearnFilter, LEARN_FILTERS, statusOf, countBy, filterBy
 * @reuses domain (isLearned, isDue, SrsProgress)
 * @standards CC-01, ALG (một định nghĩa "đã học" — domain isLearned)
 * @change openspec/changes/add-learned-progress
 */
import { isDue, isLearned, type SrsProgress } from "@classplay/domain";

/** Bộ lọc danh sách. */
export const LEARN_FILTERS = ["all", "new", "learned", "review"] as const;
/** Một bộ lọc. */
export type LearnFilter = (typeof LEARN_FILTERS)[number];

/** Trạng thái hiển thị của một mục. */
export function statusOf(p: SrsProgress | undefined, now: number): "new" | "learned" | "review" | "memorized" {
  if (!isLearned(p) || !p) return "new";
  if (p.status === "needs_review" || isDue(p, now)) return "review";
  return p.status === "memorized" ? "memorized" : "learned";
}

/** Số mục theo bộ lọc (đã học gồm cả cần ôn + đã thuộc). */
export function countBy(ids: readonly number[], of: (id: number) => SrsProgress | undefined, now: number): Readonly<Record<LearnFilter, number>> & { readonly memorized: number } {
  let learned = 0;
  let review = 0;
  let memorized = 0;
  for (const id of ids) {
    const s = statusOf(of(id), now);
    if (s === "new") continue;
    learned += 1;
    if (s === "review") review += 1;
    if (s === "memorized") memorized += 1;
  }
  return { all: ids.length, new: ids.length - learned, learned, review, memorized };
}

/** Lọc theo trạng thái. */
export function filterBy<T extends { readonly id: number }>(items: readonly T[], f: LearnFilter, of: (id: number) => SrsProgress | undefined, now: number): readonly T[] {
  if (f === "all") return items;
  return items.filter((x) => {
    const s = statusOf(of(x.id), now);
    return f === "new" ? s === "new" : f === "review" ? s === "review" : s !== "new";
  });
}
