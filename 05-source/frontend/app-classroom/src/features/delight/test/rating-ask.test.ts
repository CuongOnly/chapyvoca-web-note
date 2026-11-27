/**
 * @file 05-source/frontend/app-classroom/src/features/delight/test/rating-ask.test.ts
 * @purpose Hỏi đánh giá không làm phiền (add-launch-access): đã gửi → 30 ngày không tự hỏi, "để sau" → 1 ngày; % hoàn thành một cấp đếm từ vựng bộ mẫu + mẫu câu + ngữ pháp theo dải id (bộ khác không tính)
 * @exports -
 * @reuses delight/rating-dialog (shouldAsk), shared/level-gate (levelPercent)
 * @standards CC-01, CC-13
 * @change openspec/changes/add-launch-access
 */
import { NEW_PROGRESS, type SrsProgress } from "@classplay/domain";
import { zhManifestSchema, type LearnKind } from "@classplay/schemas";
import { describe, expect, it } from "vitest";
import { levelPercent } from "../../../routes/shared/level-gate";
import { hasRated, markRated, ratedKeyFor, shouldAsk } from "../rating-dialog";

const DAY = 86_400_000;

describe("rating prompt frequency", () => {
  it("asks exactly once per account until rated, then never auto-asks again", () => {
    const now = 100 * DAY;
    expect(shouldAsk(null)).toBe(true);
    expect(shouldAsk(now - DAY)).toBe(false);
    expect(shouldAsk(now - 90 * DAY)).toBe(false);
    const k1 = ratedKeyFor("Minh Anh");
    const k2 = ratedKeyFor("Lan");
    expect(hasRated(null, k1)).toBe(false);
    const saved = markRated(null, k1);
    expect(hasRated(saved, k1)).toBe(true);
    expect(hasRated(saved, k2)).toBe(false);
    expect(hasRated(markRated(saved, k2), k2)).toBe(true);
  });
});

describe("level percent", () => {
  it("counts learned main-deck words, sentences and grammar of the level", () => {
    const pack = (kind: string, minId: number, maxId: number, deck?: string) => ({ file: `${kind}-${String(minId)}.json`, kind, level: "3", count: maxId - minId + 1, minId, maxId, sha256: "a".repeat(64), ...(deck ? { deck } : {}) });
    const m = zhManifestSchema.parse({ v: 1, totals: { vocab: 0, sentences: 0, grammar: 0, readings: 0 }, packs: [pack("vocab-index", 1, 6, "tu_vung_mau"), pack("vocab-index", 50, 59, "luong_tu"), pack("sentences", 100, 101), pack("grammar", 200, 201)] });
    const learned: SrsProgress = { ...NEW_PROGRESS, status: "learning", reviews: 1, correct: 1 };
    const all = new Map<LearnKind, Map<number, SrsProgress>>([
      ["vocab", new Map([[1, learned], [2, learned], [3, learned], [55, learned]])],
      ["sentence", new Map([[100, learned]])],
      ["grammar", new Map()],
    ]);
    expect(levelPercent(m, "3", all)).toBe(40); // (3 từ + 1 câu) / (6 + 2 + 2)
    expect(levelPercent(m, "4", all)).toBe(0);
  });
});
