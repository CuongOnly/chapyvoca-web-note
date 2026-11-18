/**
 * @file 05-source/frontend/storage/test/learner.contract.test.ts
 * @purpose Hợp đồng kho người học chạy trên memory VÀ Dexie: tiến độ theo loại, ghi sai bị từ chối, XP chỉ cộng, tổng + ngày học, lịch sắp theo ngày
 * @exports -
 * @reuses storage (learner repos), domain (recordReview)
 * @standards CC-13, TS-03 (dữ liệu giả), rule 6
 * @change openspec/changes/zh-learning
 */
import "fake-indexeddb/auto";
import { recordReview } from "@classplay/domain";
import { describe, expect, it } from "vitest";
import { createDexieLearnerRepo, createMemoryLearnerRepo, type LearnerRepo } from "../src/index";

const stores: readonly [string, () => LearnerRepo][] = [
  ["memory", () => createMemoryLearnerRepo()],
  ["dexie", () => createDexieLearnerRepo(`learner-${String(Math.random())}`)],
];
const T0 = 1_700_000_000_000;

describe.each(stores)("LearnerRepo (%s)", (_name, make) => {
  it("keeps progress per kind and counts memorized/reviewed", async () => {
    const repo = make();
    let p = recordReview(null, true, T0);
    for (let i = 0; i < 3; i += 1) p = recordReview(p, true, p.dueAt ?? T0); // ôn đúng hạn mỗi lần → 4 → 14 → 30 ngày
    expect((await repo.saveProgress("vocab", 7, p)).ok).toBe(true);
    expect((await repo.saveProgress("grammar", 7, recordReview(null, false, T0))).ok).toBe(true);
    expect((await repo.progressOf("vocab")).get(7)?.status).toBe("memorized");
    expect((await repo.progressGet("vocab", 7))?.status).toBe("memorized");
    expect(await repo.progressGet("vocab", 8)).toBeUndefined();
    expect((await repo.progressOf("grammar")).get(7)?.status).toBe("needs_review");
    expect(await repo.totals()).toMatchObject({ memorized: 1, reviewed: 2 });
  });

  it("refuses negative XP and odd keys, sums XP and days", async () => {
    const repo = make();
    expect((await repo.logActivity({ at: T0, day: "2026-11-06", kind: "review", detail: "x", xp: -5 })).ok).toBe(false);
    expect((await repo.saveProgress("vocab", -1, recordReview(null, true, T0))).ok).toBe(false);
    await repo.logActivity({ at: T0, day: "2026-11-05", kind: "game", detail: "Ghép thẻ", xp: 30 });
    await repo.logActivity({ at: T0 + 1, day: "2026-11-06", kind: "review", detail: "Ôn 10 từ", xp: 80 });
    expect(await repo.totals()).toMatchObject({ xp: 110, days: ["2026-11-05", "2026-11-06"] });
    expect((await repo.recentActivity(1)).map((a) => a.detail)).toEqual(["Ôn 10 từ"]);
  });

  it("schedule sorted by date; delete removes", async () => {
    const repo = make();
    await repo.saveSchedule({ id: "b", date: "2026-11-08", plan: "Ôn HSK 2", done: false, awarded: false });
    await repo.saveSchedule({ id: "a", date: "2026-11-07", plan: "Học 10 từ mới", done: true, awarded: true });
    expect((await repo.saveSchedule({ id: "c", date: "2026-13-45", plan: "x", done: false, awarded: false })).ok).toBe(false);
    expect((await repo.schedule()).map((s) => s.id)).toEqual(["a", "b"]);
    await repo.deleteSchedule("a");
    expect((await repo.schedule()).map((s) => s.id)).toEqual(["b"]);
  });
});

describe.each(stores)("LearnerRepo limits (%s)", (_name, make) => {
  it("keeps only the newest activity rows but never lowers XP or days", async () => {
    const { MAX_ACTIVITY_ROWS } = await import("../src/index");
    const repo = make();
    for (let i = 0; i < MAX_ACTIVITY_ROWS + 3; i += 1) await repo.logActivity({ at: T0 + i, day: i === 0 ? "2026-11-01" : "2026-11-06", kind: "game", detail: "g", xp: 1 });
    const t = await repo.totals();
    expect(t.xp).toBe(MAX_ACTIVITY_ROWS + 3); // dòng cũ đã gộp: XP không giảm
    expect(t.days).toContain("2026-11-01"); // ngày học cũ vẫn tính chuỗi
  }, 60_000);
});
