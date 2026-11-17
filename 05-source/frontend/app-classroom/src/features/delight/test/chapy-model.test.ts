/**
 * @file 05-source/frontend/app-classroom/src/features/delight/test/chapy-model.test.ts
 * @purpose Máy trạng thái Chapy + con trỏ + học xong cấp (add-delight-effects): chạm 1 nói, 2 cáu, 3 khóc, 4 ngủ; chạm khi ngủ → thức; 60 s không chạm → ngủ; điểm đến luôn đủ xa và trong mép; con trỏ đuổi mượt độc lập tốc độ khung; cấp chỉ "xong" khi mọi từ trong dải id đã có lượt ôn
 * @exports -
 * @reuses delight/{chapy-model,cursor,level-done}, domain (createSeededRng, expandSeed, recordReview)
 * @standards CC-13, TS-03, ALG (Rng truyền vào)
 * @change openspec/changes/add-delight-effects
 */
import { createSeededRng, expandSeed, recordReview, type SrsProgress } from "@classplay/domain";
import type { ZhManifest } from "@classplay/schemas";
import { describe, expect, it } from "vitest";
import { CHAPY_IDLE_MS, initialChapy, nextTarget, tapChapy, tickChapy } from "../chapy-model";
import { ease } from "../cursor";
import { levelLearned } from "../level-done";

describe("Chapy mood machine", () => {
  it("talks, gets angry, cries, then rests on the 4th tap, and wakes on the next", () => {
    let s = initialChapy(0);
    const moods: string[] = [];
    for (let i = 1; i <= 5; i += 1) { s = tapChapy(s, i); moods.push(s.mood); }
    expect(moods).toEqual(["talk", "angry", "cry", "sleep", "walk"]);
  });

  it("rests after 60 s without a tap, not before", () => {
    const s = tapChapy(initialChapy(0), 1000);
    expect(tickChapy(s, 1000 + CHAPY_IDLE_MS - 1).mood).toBe("talk");
    expect(tickChapy(s, 1000 + CHAPY_IDLE_MS).mood).toBe("sleep");
  });

  it("walks to targets inside the edges and at least 20 % away", () => {
    const rng = createSeededRng(expandSeed(42));
    let at = 0.5;
    for (let i = 0; i < 200; i += 1) {
      const next = nextTarget(at, rng);
      expect(next).toBeGreaterThanOrEqual(0.08);
      expect(next).toBeLessThanOrEqual(0.92);
      expect(Math.abs(next - at)).toBeGreaterThanOrEqual(0.2 - 1e-9);
      at = next;
    }
  });
});

describe("smooth cursor", () => {
  it("covers the same distance per second at 60 and 120 fps", () => {
    let a = 0;
    let b = 0;
    for (let i = 0; i < 60; i += 1) a = ease(a, 100, 16);
    for (let i = 0; i < 120; i += 1) b = ease(b, 100, 8);
    expect(Math.abs(a - b)).toBeLessThan(0.5);
    expect(a).toBeGreaterThan(99);
  });
});

describe("level learned", () => {
  const manifest: ZhManifest = { v: 1, totals: { vocab: 3, sentences: 0, grammar: 0, readings: 0 }, packs: [
    { file: "vocab-tu_vung_mau-1.json", kind: "vocab-index", deck: "tu_vung_mau", level: "1", count: 3, sha256: "0".repeat(64), minId: 1, maxId: 3 },
  ] };
  const seen = (ids: readonly number[]): Map<number, SrsProgress> => new Map(ids.map((id) => [id, recordReview(null, true, 0)]));

  it("is done only when every word of the level has been reviewed", () => {
    expect(levelLearned(manifest, "1", seen([1, 2]))).toBe(false);
    expect(levelLearned(manifest, "1", seen([1, 2, 99]))).toBe(false); // từ ngoài cấp không tính
    expect(levelLearned(manifest, "1", seen([1, 2, 3]))).toBe(true);
    expect(levelLearned(manifest, "2", seen([1, 2, 3]))).toBe(false);
  });
});
