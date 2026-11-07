/**
 * @file 05-source/frontend/app-classroom/src/features/zh-arcade/test/srs-feed.test.ts
 * @purpose Chọn từ cho ván chơi theo trí nhớ: từ cần ôn đứng trước từ mới, từ đã nhớ (chưa đến hạn) đứng cuối; không trùng, không quá `n`; cùng hạt giống → cùng thứ tự; hai câu trả lời cùng lúc cho một từ đều được ghi
 * @exports -
 * @reuses zh-arcade/srs-feed, domain (recordReview, createSeededRng, expandSeed)
 * @standards CC-13, ALG (hàng đợi ôn), TS-03 (dữ liệu giả)
 * @change openspec/changes/zh-games-plus
 */
import { createSeededRng, expandSeed, recordReview, type SrsProgress } from "@classplay/domain";
import { describe, expect, it } from "vitest";
import type { ArcadeWord } from "../arcade-logic";
import { learner } from "../../../app/learner";
import { pickWords, recordAnswer } from "../srs-feed";

const NOW = 1_800_000_000_000;
const rng = (n: number) => createSeededRng(expandSeed(n));
const W: ArcadeWord[] = Array.from({ length: 12 }, (_, i) => ({ id: i + 1, zh: `字${String(i)}`, pinyin: "zì", meaning: `nghĩa ${String(i)}` }));
// từ 1 cần ôn (trả lời sai), từ 2 đã nhớ (chưa đến hạn), còn lại mới
const progress = new Map<number, SrsProgress>([[1, recordReview(null, false, NOW - 1000)], [2, recordReview(null, true, NOW - 1000)]]);

describe("pickWords (games ↔ SRS)", () => {
  it("puts needs-review words first and not-yet-due words last", () => {
    const ids = pickWords(W, { progress, now: NOW, rng: rng(7) }).map((w) => w.id);
    expect(ids.at(0)).toBe(1);
    expect(ids.at(-1)).toBe(2);
    expect(new Set(ids).size).toBe(W.length);
  });

  it("respects the limit and is deterministic for one seed", () => {
    expect(pickWords(W, { progress, now: NOW, rng: rng(3) }, 5)).toHaveLength(5);
    expect(pickWords(W, { progress, now: NOW, rng: rng(3) }, 5)).toEqual(pickWords(W, { progress, now: NOW, rng: rng(3) }, 5));
  });

  it("two answers for the same word at once are both recorded (no lost update)", async () => {
    await Promise.all([recordAnswer(99, true), recordAnswer(99, false), recordAnswer(99, true)]);
    expect((await learner().progressGet("vocab", 99))?.reviews).toBe(3);
  });
});
