/**
 * @file 05-source/frontend/app-classroom/src/features/zh-arcade/test/quiz-logic.test.ts
 * @purpose Câu hỏi 7 trò mới: đáp án luôn nằm trong lựa chọn và không mơ hồ, Đúng/Sai có cả hai loại, điền chữ che đúng một chữ và nhiễu không trùng, đổi thanh điệu giữ âm, chuột đích ló ≥ 2 lần, xếp chữ không trùng thứ tự đúng, cùng Rng → cùng câu
 * @exports -
 * @reuses zh-arcade/quiz-logic
 * @standards CC-13, TS-03
 * @change openspec/changes/add-arcade-seven
 */
import { createSeededRng, expandSeed } from "@classplay/domain";
import { describe, expect, it } from "vitest";
import type { ArcadeWord } from "../arcade-logic";
import { buildFillQuiz, buildHanziQuiz, buildMoleRounds, buildOrderRounds, buildSprintQuiz, buildToneQuiz, buildTrueFalse, retone } from "../quiz-logic";

const W: ArcadeWord[] = [
  { id: 1, zh: "学生", pinyin: "xuésheng", meaning: "học sinh" }, { id: 2, zh: "老师", pinyin: "lǎoshī", meaning: "giáo viên" },
  { id: 3, zh: "中国", pinyin: "Zhōngguó", meaning: "Trung Quốc" }, { id: 4, zh: "朋友", pinyin: "péngyou", meaning: "bạn bè" },
  { id: 5, zh: "喝水", pinyin: "hē shuǐ", meaning: "uống nước" }, { id: 6, zh: "书", pinyin: "shū", meaning: "sách" },
];
const rng = (s = 7) => createSeededRng(expandSeed(s));

describe("seven new arcade games", () => {
  it("hanzi / sprint questions always contain the answer once", () => {
    for (const q of [...buildHanziQuiz(W, 5, rng()), ...buildSprintQuiz(W, 8, rng(3))]) {
      expect(q.options.filter((o, i) => i === q.answer && (o === q.word.zh || o === q.word.meaning))).toHaveLength(1);
      expect(new Set(q.options).size).toBe(q.options.length);
    }
    expect(buildHanziQuiz(W, 5, rng())).toEqual(buildHanziQuiz(W, 5, rng()));
  });

  it("true/false shows both real and fake meanings", () => {
    const qs = buildTrueFalse(W, 6, rng(11), ["T", "F"]);
    expect(new Set(qs.map((q) => q.answer))).toEqual(new Set([0, 1]));
    for (const q of qs) expect(q.hint.includes(q.word.meaning)).toBe(q.answer === 0);
  });

  it("fill hides exactly one character and decoys never repeat word characters", () => {
    for (const q of buildFillQuiz(W, 5, rng(5))) {
      expect(Array.from(q.prompt).filter((c) => c === "＿")).toHaveLength(1);
      const answer = q.options.at(q.answer) ?? "";
      expect(q.prompt.replace("＿", answer)).toBe(q.word.zh);
      expect(q.options.filter((o) => q.word.zh.includes(o))).toEqual([answer]);
    }
  });

  it("tone variants keep the letters and differ only in tone marks", () => {
    expect(retone("lǎoshī", 0, 0)).toBe("lāoshī");
    expect(retone("shū", 0, 3)).toBe("shù");
    expect(retone("ma", 0, 1)).toBeNull();
    for (const q of buildToneQuiz(W, 5, rng(2))) {
      expect(q.options.at(q.answer)).toBe(q.word.pinyin);
      expect(new Set(q.options.map((o) => o.normalize("NFD").replace(/[̀-ͯ]/gu, ""))).size).toBe(1);
    }
  });

  it("the target mole pops at least twice; build-the-word chips are never in order", () => {
    for (const r of buildMoleRounds(W, 4, 7, rng(9))) {
      expect(r.pops).toHaveLength(7);
      expect(r.pops.filter((w) => w.id === r.word.id).length).toBeGreaterThanOrEqual(2);
    }
    for (const r of buildOrderRounds(W, 5, rng(4))) {
      expect(r.chips.join("")).not.toBe(r.word.zh);
      expect([...r.chips].sort()).toEqual([...r.chars].sort());
    }
  });
});
