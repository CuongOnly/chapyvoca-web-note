/**
 * @file 05-source/frontend/app-classroom/src/features/zh-arcade/test/arcade-logic.test.ts
 * @purpose Luật trò chơi học từ: câu hỏi có đúng 1 đáp án trong 4 lựa chọn khác nhau, cặp thẻ đủ đôi, vòng pinyin dùng âm tiết thật + chip luôn bị xáo, cùng hạt giống → cùng kết quả
 * @exports -
 * @reuses zh-arcade/arcade-logic, domain (createSeededRng, expandSeed)
 * @standards CC-13, rule 1, TS-03 (dữ liệu giả)
 * @change openspec/changes/zh-games
 */
import { createSeededRng, expandSeed } from "@classplay/domain";
import fc from "fast-check";
import { describe, expect, it } from "vitest";
import { buildChoices, buildListenChoices, buildPairs, buildPinyinRounds, type ArcadeWord } from "../arcade-logic";

const rng = (n: number) => createSeededRng(expandSeed(n));
const W: ArcadeWord[] = [
  { id: 1, zh: "上班", pinyin: "shàng bān", meaning: "đi làm" }, { id: 2, zh: "中国", pinyin: "Zhōngguó", meaning: "Trung Quốc" },
  { id: 3, zh: "中", pinyin: "zhōng", meaning: "giữa" }, { id: 4, zh: "国", pinyin: "guó", meaning: "nước" },
  { id: 5, zh: "书", pinyin: "shū", meaning: "sách" }, { id: 6, zh: "下课", pinyin: "xià kè", meaning: "tan học" },
  { id: 7, zh: "好", pinyin: "hǎo", meaning: "tốt" },
];

describe("arcade logic", () => {
  it("choices: 4 distinct options, exactly one correct, deterministic per seed", () => {
    fc.assert(fc.property(fc.integer(), (seed) => {
      const qs = buildChoices(W, 5, rng(seed));
      expect(qs).toHaveLength(5);
      for (const q of qs) {
        expect(new Set(q.options).size).toBe(4);
        expect(q.options[q.answer]).toBe(q.word.meaning);
      }
      expect(buildChoices(W, 5, rng(seed))).toEqual(qs);
    }));
    expect(buildChoices(W.slice(0, 3), 5, rng(1))).toEqual([]);
  });

  it("pairs: every pair has a character card and a meaning card", () => {
    const cards = buildPairs(W, 6, rng(3));
    expect(cards).toHaveLength(12);
    for (let p = 0; p < 6; p += 1) expect(cards.filter((c) => c.pair === p).map((c) => c.face).sort()).toEqual(["meaning", "zh"]);
  });

  it("pinyin rounds use real syllables and never start solved", () => {
    const rounds = buildPinyinRounds(W, 8, rng(9));
    const byWord = new Map(rounds.map((r) => [r.word.zh, r.syllables.join(" ")]));
    expect(byWord.get("上班")).toBe("shàng bān");
    expect(byWord.get("中国")).toBe("zhōng guó"); // ghép từ các từ một-chữ của bộ
    for (const r of rounds) expect(r.chips.join(" ")).not.toBe(r.syllables.join(" "));
  });

  it("listening: 4 different characters, the right one is the word itself", () => {
    for (const q of buildListenChoices(W, 5, rng(4))) {
      expect(new Set(q.options).size).toBe(4);
      expect(q.options[q.answer]).toBe(q.word.zh);
    }
  });
});
