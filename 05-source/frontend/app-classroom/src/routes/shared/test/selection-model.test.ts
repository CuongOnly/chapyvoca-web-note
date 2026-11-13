/**
 * @file 05-source/frontend/app-classroom/src/routes/shared/test/selection-model.test.ts
 * @purpose Giải nghĩa đoạn tô đen: tô trọn câu → pinyin + bản dịch đúng như bài; tô một phần → pinyin cắt đúng từ pinyin của bài (chữ đa âm theo bài, không theo đoán), từ bị chạm không bị cắt đôi, bảng từ của bài được ưu tiên, từ chưa có ghi "none"; pinyin của bài không căn được → pinyin tự động có ghi nguồn; căn pinyin xử lý viết liền, số, âm cuốn lưỡi và từ chối pinyin sai
 * @exports -
 * @reuses routes/shared/selection-model, @classplay/content/zh-speech (alignPinyin, charReadings)
 * @standards CC-13, TS-03, rule 7
 * @change openspec/changes/add-selection-gloss
 */
import type { ZhWord } from "@classplay/content/zh";
import { alignPinyin, charReadings } from "@classplay/content/zh-speech";
import { describe, expect, it } from "vitest";
import { glossPart, type GlossLineData } from "../selection-model";

const w = (zh: string, pinyin: string, meaning: string, wordType = "Danh từ"): [string, ZhWord] => [zh, { zh, pinyin, meaning, wordType, hanViet: "" }];
const LEX = new Map([w("银行", "yínháng", "ngân hàng"), w("行长", "hángzhǎng", "giám đốc ngân hàng"), w("我们", "wǒmen", "chúng tôi", "Đại từ"), w("欢迎", "huānyíng", "chào mừng", "Động từ"), w("光临", "guānglín", "ghé thăm", "Động từ")]);
const AUTO = (s: string): string => `auto(${s})`;
const LINE: GlossLineData = { zh: "我们去银行。", pinyin: "Wǒmen qù yínháng.", meaning: "Chúng tôi đi ngân hàng." };

describe("alignPinyin", () => {
  it("splits joined pinyin per character, keeping the authored tones", () => {
    expect(alignPinyin("欢迎光临！", "Huānyíng guānglín!", charReadings)).toEqual(["huān", "yíng", "guāng", "lín", null]);
    expect(alignPinyin("银行行长", "yínháng hángzhǎng", charReadings)).toEqual(["yín", "háng", "háng", "zhǎng"]);
  });
  it("handles digits, erhua and the apostrophe", () => {
    expect(alignPinyin("今年是2026年。", "Jīnnián shì èr líng èr liù nián.", charReadings)).toEqual(["jīn", "nián", "shì", "èr", "líng", "èr", "liù", "nián", null]);
    expect(alignPinyin("多穿点衣服", "duō chuān diǎnr yīfu", charReadings)?.at(2)).toBe("diǎnr");
    expect(alignPinyin("西安", "Xī'ān", charReadings)).toEqual(["xī", "ān"]);
  });
  it("refuses authored pinyin that does not match the characters", () => {
    expect(alignPinyin("新鲜", "xīnxuān", charReadings)).toBeNull();
    expect(alignPinyin("您好", "Nǐ hǎo", charReadings)).toBeNull();
  });
});

describe("glossPart", () => {
  const align = alignPinyin(LINE.zh, LINE.pinyin, charReadings);
  it("a whole sentence shows the lesson's own pinyin and translation", () => {
    const p = glossPart(LINE, [0, LINE.zh.length], { lex: LEX, align, auto: AUTO });
    expect(p).toMatchObject({ full: true, pinyin: "Wǒmen qù yínháng.", pinyinSource: "authored", meaning: "Chúng tôi đi ngân hàng." });
  });
  it("a part uses the lesson's pinyin and whole touched words", () => {
    const p = glossPart(LINE, [3, 4], { lex: LEX, align, auto: AUTO }); // chỉ tô 银
    expect(p).toMatchObject({ full: false, text: "银", pinyin: "yín", pinyinSource: "authored" });
    expect(p.words.map((x) => [x.zh, x.pinyin, x.meaning, x.source])).toEqual([["银行", "yín háng", "ngân hàng", "dictionary"]]);
  });
  it("unknown words are marked, never guessed; bad authored pinyin falls back to labelled auto pinyin", () => {
    const p = glossPart(LINE, [2, 3], { lex: LEX, align, auto: AUTO });
    expect(p.words).toEqual([{ zh: "去", pinyin: "qù", meaning: null, wordType: "", hanViet: "", source: "none" }]);
    const bad = glossPart({ zh: "新鲜", pinyin: "xīnxuān", meaning: "tươi" }, [0, 1], { lex: LEX, align: null, auto: AUTO });
    expect(bad).toMatchObject({ pinyin: "auto(新)", pinyinSource: "auto" });
  });
  it("the reading's own glossary wins over the dictionary", () => {
    const line = { ...LINE, glossary: [{ word: "银行", pinyin: "yínháng", meaning: "nhà băng (trong bài)" }] };
    expect(glossPart(line, [3, 5], { lex: LEX, align, auto: AUTO }).words.at(0)).toMatchObject({ meaning: "nhà băng (trong bài)", source: "glossary" });
  });
});
