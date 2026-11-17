/**
 * @file 05-source/frontend/app-classroom/src/features/delight/test/chapy-model.test.ts
 * @purpose Logic Chapy (mascot studio): cấu hình quản trị chuẩn hoá (lạ → mặc định, kẹp giới hạn), cỡ điện thoại nhỏ xinh / ẩn; chạm đi vòng hành động (không đi dạo → bỏ hành động đi được), ngủ → dậy vẫy tay; lâu không chạm → ngủ; đạo diễn không lặp, đi xong → đứng; điểm đến cách xa; con trỏ đuổi độc lập tốc độ khung hình; học xong cấp
 * @exports -
 * @reuses delight/{chapy-model,cursor,level-done}
 * @standards CC-13, TS-03 (dữ liệu giả)
 * @change openspec/changes/add-mascot-studio
 */
import type { Rng } from "@classplay/contracts";
import { recordReview, type SrsProgress } from "@classplay/domain";
import type { ZhManifest } from "@classplay/schemas";
import { describe, expect, it } from "vitest";
import { CHAPY_ACTIONS, DEFAULT_MASCOT, initialChapy, mascotConfigOf, moveFactor, nextTarget, pickAction, sizeOf, tapChapy, tickChapy } from "../chapy-model";
import { ease } from "../cursor";
import { levelLearned } from "../level-done";

/** Rng giả theo dãy số cho sẵn. */
function seq(values: readonly number[]): Rng {
  let i = 0;
  const next = (): number => values[i++ % values.length] ?? 0;
  return { next, int: (m) => Math.floor(next() * m) };
}

describe("Chapy mascot", () => {
  it("normalises admin settings and sizes a cute phone mascot", () => {
    expect(mascotConfigOf({})).toEqual(DEFAULT_MASCOT);
    const c = mascotConfigOf({ "mascot.size": "large", "mascot.mobile": "tiny", "mascot.speed": "warp", "mascot.actionSeconds": 999, "mascot.idleSeconds": 1, "mascot.greeting": "  Xin chào lớp 3A  " });
    expect([c.size, c.mobile, c.speed, c.actionSeconds, c.idleSeconds, c.greeting]).toEqual(["large", "tiny", "normal", 60, 15, "Xin chào lớp 3A"]);
    expect(sizeOf(c, false)).toBe(140);
    expect(sizeOf(c, true)).toBeLessThan(60);
    expect(sizeOf(mascotConfigOf({ "mascot.mobile": "hidden" }), true)).toBe(0);
  });

  it("taps cycle through the actions; without roaming the moving ones are skipped", () => {
    let s = initialChapy(0);
    expect(s.action).toBe("wave");
    const seen = new Set<string>();
    for (let i = 0; i < CHAPY_ACTIONS.length; i += 1) { s = tapChapy(s, i, false); seen.add(s.action); }
    expect(CHAPY_ACTIONS.filter((a) => seen.has(a)).every((a) => moveFactor(a) === 0)).toBe(true);
    expect(seen.has("sleep")).toBe(false);
    expect(tapChapy({ action: "sleep", taps: 0, lastActive: 0 }, 5, true)).toEqual({ action: "wave", taps: 0, lastActive: 5 });
  });

  it("falls asleep after the idle time set by the admin", () => {
    const s = initialChapy(0);
    expect(tickChapy(s, 29_999, 30_000)).toBe(s);
    expect(tickChapy(s, 30_000, 30_000).action).toBe("sleep");
  });

  it("the director never repeats and stops walking to do something else", () => {
    for (const v of [0, 0.3, 0.6, 0.99]) {
      expect(pickAction("study", seq([v]), true)).not.toBe("study");
      expect(moveFactor(pickAction("walk", seq([v]), true))).toBe(0);
      expect(moveFactor(pickAction("eat", seq([v]), false))).toBe(0);
    }
  });

  it("next target is at least 20% away and inside the edges", () => {
    for (const v of [0, 0.1, 0.5, 0.9, 0.99]) {
      const t = nextTarget(0.5, seq([v]));
      expect(t).toBeGreaterThanOrEqual(0.06);
      expect(t).toBeLessThanOrEqual(0.94);
      expect(Math.abs(t - 0.5)).toBeGreaterThanOrEqual(0.2 - 1e-9);
    }
  });

  it("the cursor chases independently of the frame rate", () => {
    const one = ease(0, 100, 32);
    const two = ease(ease(0, 100, 16), 100, 16);
    expect(Math.abs(one - two)).toBeLessThan(1e-9);
  });

  it("a level is learned when every word of the HSK deck has been reviewed", () => {
    const m: ZhManifest = { v: 1, totals: { vocab: 3, sentences: 0, grammar: 0, readings: 0 }, packs: [{ file: "vocab-tu_vung_mau-1.json", kind: "vocab-index", deck: "tu_vung_mau", level: "1", count: 3, minId: 1, maxId: 3, sha256: "a".repeat(64) }] };
    const seen = (ids: readonly number[]): Map<number, SrsProgress> => new Map(ids.map((id) => [id, recordReview(null, true, 0)]));
    expect(levelLearned(m, "1", seen([1, 2]))).toBe(false);
    expect(levelLearned(m, "1", seen([1, 2, 99]))).toBe(false); // từ ngoài cấp không tính
    expect(levelLearned(m, "1", seen([1, 2, 3]))).toBe(true);
  });
});
