/**
 * @file 05-source/frontend/games/picture-match/test/logic.test.ts
 * @purpose Logic Ghép ảnh – từ: từ là hoán vị không trùng thứ tự gốc, ảnh thứ i đi với cặp i (thiếu ảnh → chữ vế trái), tối đa 6 ô; chọn/đặt đúng/sai/xong, ô đã đầy không nhận thêm
 * @exports -
 * @reuses logic/state
 * @standards CC-13, TS-03 (dữ liệu giả)
 * @change openspec/changes/add-picture-match
 */
import type { PairsQuestion, QuestionId } from "@classplay/contracts";
import { describe, expect, it } from "vitest";
import { createBoardState, dealBoard, MAX_CARDS } from "../src/logic/state";

const qid = (s: string): QuestionId => s as QuestionId; // eslint-disable-line @typescript-eslint/consistent-type-assertions -- test fake
const rt = (text: string) => ({ text, format: "plain" as const });
const words = ["run", "swim", "read", "sleep"];
const Q: PairsQuestion = { id: qid("q1"), kind: "pairs", subject: "english", gradeBand: "g3-5", difficulty: 1, bloom: "remember", prompt: rt("Match"), explanation: rt("Actions"), source: "teacher",
  pairs: words.map((w) => ({ left: rt(`Bé ${w}`), right: rt(w) })), media: words.slice(0, 3).map((w) => ({ kind: "image" as const, assetId: `img-${w}`, alt: `A child ${w}s` })) };
const rng = (seed: number) => { let s = seed; const next = (): number => { s = (s * 1_103_515_245 + 12_345) % 2_147_483_648; return s / 2_147_483_648; }; return { next, int: (m: number) => Math.floor(next() * m) }; };

describe("Picture – word board", () => {
  it("shuffles the words, never in the original order; pictures follow the media order", () => {
    for (let seed = 1; seed < 40; seed += 1) {
      const b = dealBoard(Q, rng(seed));
      expect(b.words.map((w) => w.pair).sort()).toEqual([0, 1, 2, 3]);
      expect(b.words.every((w, i) => w.pair === i)).toBe(false);
    }
    const b = dealBoard(Q, rng(3));
    expect(b.pictures.map((p) => p.assetId)).toEqual(["img-run", "img-swim", "img-read", null]);
    expect(b.pictures.at(3)?.caption).toBe("Bé sleep"); // không có ảnh → chữ vế trái
    expect(b.pictures.at(0)?.caption).toBe("A child runs");
  });

  it("caps a board at six cards", () => {
    const big = { ...Q, pairs: Array.from({ length: 9 }, (_, i) => ({ left: rt(`L${String(i)}`), right: rt(`R${String(i)}`) })) };
    expect(dealBoard(big, rng(2)).pictures).toHaveLength(MAX_CARDS);
  });

  it("places words: wrong costs nothing, right fills the picture, last one finishes", () => {
    const b = dealBoard(Q, rng(5));
    const s = createBoardState(b);
    const wordFor = (pair: number): number => b.words.findIndex((w) => w.pair === pair);
    s.select(wordFor(0));
    expect(s.selected()).toBe(wordFor(0));
    expect(s.place(wordFor(0), 1)).toMatchObject({ kind: "miss" });
    expect(s.place(wordFor(0), 0)).toMatchObject({ kind: "match", done: false });
    expect(s.place(wordFor(1), 0)).toEqual({ kind: "ignored" }); // ảnh đã có từ
    expect(s.place(wordFor(1), 1)).toMatchObject({ kind: "match" });
    expect(s.place(wordFor(2), 2)).toMatchObject({ kind: "match" });
    expect(s.place(wordFor(3), 3)).toMatchObject({ kind: "match", done: true });
  });
});
