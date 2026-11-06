/**
 * @file 05-source/frontend/games/alchemist-match/test/board.test.ts
 * @purpose Logic bàn ghép cặp: vế phải là hoán vị (fast-check), không bao giờ trùng thứ tự gốc khi ≥ 2 cặp, cùng rng → cùng bàn; chọn/ghép/sai/xong
 * @exports -
 * @reuses logic/board, fast-check
 * @standards CC-13, rule 1, ALG (xáo không lệch), TS-03 (dữ liệu giả)
 * @change openspec/changes/game-alchemist-match
 */
import type { PairsQuestion, QuestionId, Rng } from "@classplay/contracts";
import fc from "fast-check";
import { describe, expect, it } from "vitest";
import { createMatchState, dealBoard } from "../src/logic/board";

const qid = (s: string): QuestionId => s as QuestionId; // eslint-disable-line @typescript-eslint/consistent-type-assertions -- test fake
const rt = (text: string) => ({ text, format: "plain" as const });
const question = (n: number): PairsQuestion => ({
  id: qid("q1"), kind: "pairs", subject: "chemistry", gradeBand: "g6-9", difficulty: 2, bloom: "remember", prompt: rt("Ghép"), explanation: rt("Vì vậy"), source: "teacher",
  pairs: Array.from({ length: n }, (_, i) => ({ left: rt(`L${String(i)}`), right: rt(`R${String(i)}`) })),
});
const seeded = (seed: number): Rng => { let s = seed; const next = (): number => { s = (s * 1_103_515_245 + 12_345) % 2_147_483_648; return s / 2_147_483_648; }; return { next, int: (m) => Math.floor(next() * m) }; };

describe("dealBoard", () => {
  it("right side is a permutation, never the original order, and deterministic per rng", () => {
    fc.assert(fc.property(fc.integer({ min: 2, max: 12 }), fc.integer({ min: 1, max: 1e6 }), (n, seed) => {
      const b = dealBoard(question(n), seeded(seed));
      const order = b.right.map((c) => c.pair);
      expect([...order].sort((x, y) => x - y)).toEqual(Array.from({ length: n }, (_, i) => i));
      expect(order.every((p, i) => p === i)).toBe(false);
      expect(dealBoard(question(n), seeded(seed)).right.map((c) => c.pair)).toEqual(order);
    }));
  });
});

describe("match state", () => {
  it("select, miss (no penalty), match, done", () => {
    const b = dealBoard(question(2), seeded(3));
    const s = createMatchState(b);
    const rightOf = (pair: number) => b.right.findIndex((c) => c.pair === pair);
    expect(s.tryRight(0)).toEqual({ kind: "ignored" });
    s.selectLeft(0);
    expect(s.tryRight(rightOf(1)).kind).toBe("miss");
    expect(s.selected()).toBe(-1);
    s.selectLeft(0);
    expect(s.tryRight(rightOf(0))).toMatchObject({ kind: "match", done: false });
    s.selectLeft(0); // đã ghép: không chọn lại được
    expect(s.selected()).toBe(-1);
    s.selectLeft(1);
    expect(s.tryRight(rightOf(1))).toMatchObject({ kind: "match", done: true });
  });
});
