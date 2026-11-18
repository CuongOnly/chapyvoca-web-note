/**
 * @file 05-source/frontend/app-classroom/src/features/delight/test/chapy-model.test.ts
 * @purpose Logic Chapy (mascot studio): cấu hình quản trị chuẩn hoá (lạ → mặc định, kẹp giới hạn), cỡ điện thoại nhỏ xinh / ẩn; chạm liên tiếp: 1 chạy nhanh, 2 khóc, 3 ngủ; chạm cách quãng đếm lại; ngủ → chạm/đủ giờ thì dậy; không bao giờ tự ngủ; đạo diễn không lặp, không chọn ngủ; điểm đến cách xa; con trỏ đuổi độc lập tốc độ khung hình; học xong cấp
 * @exports -
 * @reuses delight/{chapy-model,cursor,level-done}
 * @standards CC-13, TS-03 (dữ liệu giả)
 * @change openspec/changes/add-mascot-studio
 */
import type { Rng } from "@classplay/contracts";
import { recordReview, type SrsProgress } from "@classplay/domain";
import type { ZhManifest } from "@classplay/schemas";
import { describe, expect, it } from "vitest";
import { CHAPY_ACTIONS, DEFAULT_MASCOT, initialChapy, mascotConfigOf, moveFactor, nextTarget, pickAction, sizeOf, tapChapy, TAP_WINDOW_MS, wakeIfRested } from "../chapy-model";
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

  it("1 tap runs fast, 2 taps cry, 3 taps sleep; a tap while asleep wakes Chapy", () => {
    const s0 = initialChapy();
    expect([s0.pose, s0.mode]).toEqual(["wave", "roam"]);
    const s1 = tapChapy(s0, 1000);
    expect([s1.mode, s1.pose]).toEqual(["dash", "walk"]);
    const s2 = tapChapy(s1, 2000);
    expect([s2.mode, s2.pose]).toEqual(["cry", "cry"]);
    const s3 = tapChapy(s2, 3000);
    expect([s3.mode, s3.pose]).toEqual(["sleep", "sleep"]);
    const s4 = tapChapy(s3, 4000);
    expect([s4.mode, s4.pose, s4.taps]).toEqual(["roam", "wave", 0]);
  });

  it("taps further apart than the window start counting again", () => {
    const s1 = tapChapy(initialChapy(), 0);
    expect(tapChapy(s1, TAP_WINDOW_MS + 1).mode).toBe("dash");
    expect(tapChapy(s1, TAP_WINDOW_MS).mode).toBe("cry");
  });

  it("never falls asleep by itself; after the admin rest time it wakes up", () => {
    expect(wakeIfRested(initialChapy(), 10_000_000, 60_000)).toBeNull();
    const asleep = tapChapy(tapChapy(tapChapy(initialChapy(), 0), 1), 2);
    expect(wakeIfRested(asleep, 59_999, 60_000)).toBeNull();
    expect(wakeIfRested(asleep, 60_002, 60_000)?.mode).toBe("roam");
  });

  it("the director never repeats, never picks sleep, and keeps to standing actions without roaming", () => {
    for (const v of [0, 0.3, 0.6, 0.99]) {
      expect(pickAction("study", seq([v]), true)).not.toBe("study");
      expect(pickAction("walk", seq([v]), true)).not.toBe("sleep");
      expect(moveFactor(pickAction("eat", seq([v]), false))).toBe(0);
    }
    const picks = new Set([0, 0.1, 0.2, 0.3, 0.4, 0.5, 0.6, 0.7, 0.8, 0.9].map((v) => pickAction("wave", seq([v]), true)));
    expect(CHAPY_ACTIONS.filter((a) => picks.has(a) && moveFactor(a) > 0).length).toBeGreaterThan(0); // đổi được kiểu đi (rùa / trượt ván)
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
