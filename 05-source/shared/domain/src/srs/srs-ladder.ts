/**
 * @file 05-source/shared/domain/src/srs/srs-ladder.ts
 * @purpose Lặp lại ngắt quãng (SRS) chuyển từ SyncLearn: thang 1 → 4 → 14 → 30 → 90 ngày; nhớ đúng hạn → lên bậc (≥ 30 ngày = "đã thuộc"), nhớ khi chưa tới hạn → chỉ đếm đúng (không leo bậc trong một buổi), chưa nhớ → về 0 và cần ôn ngay; XP chỉ cộng (nhớ +10, chưa nhớ vẫn +2 vì đã luyện); đánh dấu sao. Thuần: thời gian truyền vào
 * @exports SRS_LADDER_DAYS, MEMORIZED_DAYS, REVIEW_XP, SrsStatus, SrsProgress, NEW_PROGRESS, nextInterval, recordReview, toggleFlag, isDue
 * @reuses -
 * @standards CC-04 (không Date.now: `now` truyền vào), rule 6 (chỉ cộng điểm), ADR-0015
 * @change openspec/changes/zh-learning
 */

const STEPS = { first: 1, second: 4, third: 14, fourth: 30, top: 90 } as const;
/** Bậc khoảng cách (ngày) theo thứ tự. */
export const SRS_LADDER_DAYS: readonly number[] = Object.values(STEPS);
/** Khoảng cách từ đó trở lên = "đã thuộc". */
export const MEMORIZED_DAYS = STEPS.fourth;
/** XP mỗi lần ôn (chỉ cộng). */
export const REVIEW_XP = { remembered: 10, practised: 2 } as const;
const DAY_MS = 86_400_000;

/** Trạng thái học của một mục. */
export type SrsStatus = "new" | "learning" | "memorized" | "needs_review";

/** Tiến độ của một mục (thời gian = ms). */
export interface SrsProgress {
  readonly status: SrsStatus;
  readonly reviews: number;
  readonly intervalDays: number;
  readonly lastAt: number | null;
  readonly dueAt: number | null;
  readonly flagged: boolean;
  /** Số lần trả lời ĐÚNG ở bất kỳ đâu (thẻ, trò chơi, luyện dịch, luyện nói); thiếu = dữ liệu cũ. */
  readonly correct?: number;
}

/** Mục chưa học. */
export const NEW_PROGRESS: SrsProgress = { status: "new", reviews: 0, intervalDays: 0, lastAt: null, dueAt: null, flagged: false };

/** Bậc kế tiếp lớn hơn hẳn bậc hiện tại; quá đỉnh → giữ đỉnh. */
export function nextInterval(current: number): number {
  const top = SRS_LADDER_DAYS.at(-1) ?? MEMORIZED_DAYS;
  return SRS_LADDER_DAYS.find((d) => d > current) ?? top;
}

/** Đúng khi CHƯA tới hạn ôn (vd. gặp lại từ nhiều lần trong một ván trò chơi): đã nhớ sẵn, chưa phải lúc giãn cách. */
const isEarly = (p: SrsProgress, now: number): boolean => (p.status === "learning" || p.status === "memorized") && p.dueAt !== null && now < p.dueAt;

/** Ghi một lần ôn: nhớ đúng hạn → lên bậc; nhớ khi chưa tới hạn → chỉ đếm đúng (không leo bậc — lặp lại NGẮT QUÃNG mới tính); chưa nhớ → về 0, cần ôn ngay. Giữ dấu sao. */
export function recordReview(p: SrsProgress | null, remembered: boolean, now: number): SrsProgress {
  const base = p ?? NEW_PROGRESS;
  const reviews = base.reviews + 1;
  if (!remembered) return { ...base, status: "needs_review", reviews, intervalDays: 0, lastAt: now, dueAt: now };
  if (isEarly(base, now)) return { ...base, reviews, lastAt: now, correct: correctOf(base) + 1 };
  const intervalDays = nextInterval(base.intervalDays);
  return { ...base, status: intervalDays >= MEMORIZED_DAYS ? "memorized" : "learning", reviews, intervalDays, lastAt: now, dueAt: now + intervalDays * DAY_MS, correct: correctOf(base) + 1 };
}

/** Số lần đúng (dữ liệu cũ chưa có bộ đếm: đang học / đã thuộc nghĩa là đã đúng ít nhất 1 lần). */
export function correctOf(p: SrsProgress): number {
  return p.correct ?? (p.status === "learning" || p.status === "memorized" ? 1 : 0);
}

/** "Đã học" = đã trả lời đúng ít nhất một lần ở bất kỳ đâu (sai sau đó vẫn là đã học, chỉ cần ôn lại). */
export function isLearned(p: SrsProgress | null | undefined): boolean {
  return p ? correctOf(p) > 0 : false;
}

/** Bật/tắt sao (không đổi lịch ôn). */
export function toggleFlag(p: SrsProgress | null): SrsProgress {
  const base = p ?? NEW_PROGRESS;
  return { ...base, flagged: !base.flagged };
}

/** Đến hạn ôn? (cần ôn hoặc đã qua hạn; mục mới không tính) */
export function isDue(p: SrsProgress, now: number): boolean {
  return p.status === "needs_review" || (p.status !== "new" && (p.dueAt ?? now) <= now);
}
