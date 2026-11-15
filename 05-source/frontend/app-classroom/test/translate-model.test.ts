/**
 * @file 05-source/frontend/app-classroom/test/translate-model.test.ts
 * @purpose Luyện dịch (thuần): so từng chữ khi gõ (bỏ dấu câu, chữ thiếu/sai có chữ đúng), thẻ ghép (cụm / từng chữ, xáo khác thứ tự gốc), hàng lặp lại câu sai N lần có nhãn lần k/N, số thanh từ pinyin, chấm nói có/không chấm thanh
 * @exports -
 * @reuses routes/practice/translate-model, domain rng
 * @standards TS-03 (dữ liệu giả), ALG (Fisher–Yates qua Rng tiêm vào)
 * @change openspec/changes/add-practice-translate
 */
import { createSeededRng, expandSeed } from "@classplay/domain";
import { describe, expect, it } from "vitest";
import { phraseTokens } from "@classplay/content/zh-speech";
import { answerRun, currentOf, diffChars, gradeSpeech, startRun, tileSet, toneOf, type TranslateItem } from "../src/routes/practice/translate-model";

const rng = () => createSeededRng(expandSeed(7));
const item = (id: number, zh: string): TranslateItem => ({ id, vi: `câu ${String(id)}`, zh, pinyin: "" });

describe("diffChars (gõ phím)", () => {
  it("ignores punctuation and spaces, marks each target character", () => {
    const d = diffChars("我很好", "我很好。");
    expect(d.correct).toBe(3);
    expect(d.total).toBe(3);
    expect(d.ok).toBe(true);
  });

  it("shows the right character where the learner typed a wrong or missing one, and extra characters", () => {
    const d = diffChars("我狠好吗啊", "我很好吗？");
    expect(d.marks).toEqual([{ char: "我", ok: true }, { char: "很", ok: false }, { char: "好", ok: true }, { char: "吗", ok: true }]);
    expect(d.extra).toEqual(["狠", "啊"]);
    expect(d.ok).toBe(false);
  });
});

describe("phraseTokens (cụm từ theo pinyin đã soạn)", () => {
  it("groups characters by the authored pinyin words", () => {
    expect(phraseTokens("我每天练习听力。", "Wǒ měitiān liànxí tīnglì.", ["wǒ", "měi", "tiān", "liàn", "xí", "tīng", "lì", null])).toEqual(["我", "每天", "练习", "听力"]);
    expect(phraseTokens("你今天晚上有空吗？", "Nǐ jīntiān wǎnshang yǒu kòng ma?", ["nǐ", "jīn", "tiān", "wǎn", "shang", "yǒu", "kòng", "ma", null])).toEqual(["你", "今天", "晚上", "有", "空", "吗"]);
  });

  it("returns null when the pinyin does not line up", () => {
    expect(phraseTokens("我很好", "Wǒ hěnhǎo ma", ["wǒ", "hěn", "hǎo"])).toBeNull();
    expect(phraseTokens("我很好", "Wǒ hěn", ["wǒ", "hěn", null])).toBeNull();
  });
});

describe("tileSet (ghép từ)", () => {
  it("phrase tiles follow the given tokens; char tiles are single characters; order is shuffled", () => {
    const tokens = ["我们", "一起", "去", "学校", "。"];
    const phrase = tileSet("我们一起去学校。", tokens, "phrase", rng());
    expect([...phrase.answer]).toEqual(["我们", "一起", "去", "学校"]);
    expect([...phrase.tiles].sort()).toEqual([...phrase.answer].sort());
    expect(phrase.tiles).not.toEqual(phrase.answer);
    const chars = tileSet("我们一起去学校。", tokens, "char", rng());
    expect(chars.answer.every((t) => t.length === 1)).toBe(true);
    expect(chars.answer.join("")).toBe("我们一起去学校");
  });
});

describe("repeat queue (lặp lại câu sai)", () => {
  it("a wrong sentence comes back labelled 1/2 then 2/2 and the run ends after both", () => {
    let run = startRun([item(1, "一"), item(2, "二"), item(3, "三")], 2);
    run = answerRun(run, false); // câu 1 sai
    const seen: string[] = [];
    for (let guard = 0; guard < 10; guard += 1) {
      const c = currentOf(run);
      if (!c) break;
      seen.push(`${String(c.item.id)}:${c.repeat ? `${String(c.repeat.attempt)}/${String(c.repeat.of)}` : "-"}`);
      run = answerRun(run, true);
    }
    expect(seen).toEqual(["2:-", "3:-", "1:1/2", "1:2/2"]);
    expect(currentOf(run)).toBeNull();
    expect(run.correct).toBe(4);
  });

  it("a repeat answered wrong starts its count again", () => {
    let run = startRun([item(1, "一")], 1);
    run = answerRun(run, false);
    run = answerRun(run, false);
    expect(currentOf(run)?.repeat).toEqual({ attempt: 1, of: 1 });
    run = answerRun(run, true);
    expect(currentOf(run)).toBeNull();
  });
});

describe("tones (thanh điệu)", () => {
  it("reads the tone number from a marked syllable", () => {
    expect(["mā", "má", "mǎ", "mà", "ma", "nǚ", "lǜ"].map(toneOf)).toEqual([1, 2, 3, 4, 0, 3, 4]);
  });

  it("tone slips are orange with a hint when strict, right when not", () => {
    const check = { marks: [{ char: "很", pinyin: "hěn", status: "tone" as const, heardPinyin: "hèn" }, { char: "好", pinyin: "hǎo", status: "missing" as const, heardPinyin: "" }], correct: 0, toneSlips: 1, total: 2, heard: "恨" };
    expect(gradeSpeech(check, true).marks.map((m) => [m.grade, m.want, m.got])).toEqual([["tone", 3, 4], ["miss", 3, null]]);
    const loose = gradeSpeech(check, false);
    expect(loose.marks.map((m) => m.grade)).toEqual(["ok", "miss"]);
    expect(loose.correct).toBe(1);
  });
});
