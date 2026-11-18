/**
 * @file 05-source/shared/domain/test/srs.test.ts
 * @purpose SRS chuyển từ SyncLearn: thang 1/4/14/30/90, chưa nhớ về 0, đã thuộc từ 30 ngày, giữ sao; hàng đợi theo tầng + xáo không lệch (thuộc tính fast-check)
 * @exports -
 * @reuses domain/srs, domain/rng (createSeededRng)
 * @standards CC-13, ALG, rule 6
 * @change openspec/changes/zh-learning
 */
import fc from "fast-check";
import { describe, expect, it } from "vitest";
import { createSeededRng } from "../src/rng/seeded-rng";
import { expandSeed } from "../src/rng/splitmix32";
import { reviewQueue, tierOf } from "../src/srs/review-queue";
import { correctOf, isDue, isLearned, MEMORIZED_DAYS, NEW_PROGRESS, nextInterval, recordReview, toggleFlag, type SrsProgress } from "../src/srs/srs-ladder";

const rngOf = (n: number) => createSeededRng(expandSeed(n));
const DAY = 86_400_000;
const T0 = 1_700_000_000_000;

describe("SRS ladder", () => {
  it("climbs 1 → 4 → 14 → 30 → 90 when each review is on time, and stays at the top", () => {
    let p: SrsProgress | null = null;
    let now = T0;
    const seen: number[] = [];
    for (let i = 0; i < 6; i += 1) { p = recordReview(p, true, now); seen.push(p.intervalDays); now = p.dueAt ?? now; }
    expect(seen).toEqual([1, 4, 14, 30, 90, 90]);
    expect(p?.status).toBe("memorized");
  });

  it("correct answers before the due date count as correct but never climb (no memorizing in one sitting)", () => {
    let p: SrsProgress | null = null;
    for (let i = 0; i < 8; i += 1) p = recordReview(p, true, T0 + i * 60_000);
    expect(p).toMatchObject({ status: "learning", intervalDays: 1, dueAt: T0 + DAY, reviews: 8, correct: 8 });
    expect(recordReview(p, true, T0 + DAY).intervalDays).toBe(4); // tới hạn → lên bậc
  });

  it("a miss resets to 0, needs review now, keeps the star", () => {
    const starred = toggleFlag(recordReview(recordReview(null, true, T0), true, T0));
    const missed = recordReview(starred, false, T0 + DAY);
    expect(missed).toMatchObject({ status: "needs_review", intervalDays: 0, dueAt: T0 + DAY, flagged: true, reviews: 3 });
    expect(recordReview(missed, true, T0 + DAY)).toMatchObject({ status: "learning", intervalDays: 1 }); // cần ôn → đúng → lên lại bậc đầu ngay
    expect(isDue(missed, T0 + DAY)).toBe(true);
  });

  it("memorized exactly from 30 days", () => {
    expect(nextInterval(14)).toBe(MEMORIZED_DAYS);
    expect(recordReview({ ...NEW_PROGRESS, status: "learning", intervalDays: 14 }, true, T0).status).toBe("memorized");
    expect(recordReview({ ...NEW_PROGRESS, status: "learning", intervalDays: 4 }, true, T0).status).toBe("learning");
  });

  it("property: a correct answer never lowers the interval", () => {
    fc.assert(fc.property(fc.constantFrom(0, 1, 4, 14, 30, 90), (d) => recordReview({ ...NEW_PROGRESS, intervalDays: d }, true, T0).intervalDays >= d));
  });
});

describe("review queue", () => {
  const progress = new Map<number, SrsProgress>([
    [1, recordReview(null, false, T0)],
    [2, recordReview(null, true, T0 - 2 * DAY)],
    [3, recordReview(null, true, T0)],
  ]);
  it("orders needs-review, new, due, not-due", () => {
    expect([1, 2, 3, 4].map((id) => tierOf(progress.get(id), T0))).toEqual([0, 2, 3, 1]);
    expect(reviewQueue([3, 4, 2, 1], { progressOf: (id) => progress.get(id), now: T0, rng: rngOf(7) }, 10)).toEqual([1, 4, 2, 3]);
  });

  it("property: same items, tier order kept, length ≤ limit, every order reachable", () => {
    fc.assert(fc.property(fc.uniqueArray(fc.integer({ min: 1, max: 500 }), { maxLength: 60 }), fc.integer(), fc.integer({ min: 0, max: 80 }), (ids, seed, limit) => {
      const q = reviewQueue(ids, { progressOf: (id) => progress.get(id), now: T0, rng: rngOf(seed) }, limit);
      expect(q.length).toBe(Math.min(limit, ids.length));
      expect(new Set(q).size).toBe(q.length);
      const tiers = q.map((id) => tierOf(progress.get(id), T0));
      expect([...tiers].sort((a, b) => a - b)).toEqual(tiers);
    }));
    const orders = new Set<string>();
    for (let s = 0; s < 300; s += 1) orders.add(reviewQueue([10, 11, 12], { progressOf: () => undefined, now: T0, rng: rngOf(s) }, 3).join());
    expect(orders.size).toBe(6);
  });
});

describe("streak", () => {
  it("counts consecutive days ending today or yesterday", async () => {
    const { streakDays } = await import("../src/srs/streak");
    expect(streakDays(["2026-11-04", "2026-11-05", "2026-11-06"], "2026-11-06")).toBe(3);
    expect(streakDays(["2026-11-04", "2026-11-05"], "2026-11-06")).toBe(2);
    expect(streakDays(["2026-11-03"], "2026-11-06")).toBe(0);
    expect(streakDays(["2026-02-28", "2026-03-01"], "2026-03-01")).toBe(2);
  });
});

describe("learned = answered right at least once, anywhere", () => {
  it("counts right answers; a later miss keeps the word learned but due for review", () => {
    expect(isLearned(null)).toBe(false);
    const miss = recordReview(null, false, 0);
    expect(isLearned(miss)).toBe(false);
    const right = recordReview(miss, true, 1);
    expect([right.correct, isLearned(right)]).toEqual([1, true]);
    const again = recordReview(right, false, 2);
    expect([again.status, isLearned(again), correctOf(again)]).toEqual(["needs_review", true, 1]);
    expect(recordReview(again, true, 3).correct).toBe(2);
  });

  it("reads old rows without the counter from their status", () => {
    const base = { reviews: 2, intervalDays: 3, lastAt: 1, dueAt: 2, flagged: false } as const;
    expect(isLearned({ ...base, status: "learning" })).toBe(true);
    expect(isLearned({ ...base, status: "memorized" })).toBe(true);
    expect(isLearned({ ...base, status: "needs_review" })).toBe(false);
  });
});
