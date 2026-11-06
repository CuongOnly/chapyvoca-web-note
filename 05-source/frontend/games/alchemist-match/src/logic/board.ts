/**
 * @file 05-source/frontend/games/alchemist-match/src/logic/board.ts
 * @purpose Bàn ghép cặp được QUYẾT ĐỊNH trước khi vẽ: vế trái giữ thứ tự câu hỏi, vế phải xáo bằng Fisher–Yates trên ctx.rng (không lệch); trạng thái chọn/ghép thuần (không DOM)
 * @exports Board, Card, MatchResult, MatchState, dealBoard, createMatchState
 * @reuses contracts (PairsQuestion, Rng, RichText)
 * @standards rule 1 (quyết định trước, hoạt hình sau), ALG (xáo không lệch bằng rng.int), rule 6 (sai không trừ điểm)
 * @change openspec/changes/game-alchemist-match
 */
import type { PairsQuestion, RichText, Rng } from "@classplay/contracts";

/** Một thẻ (pair = chỉ số cặp đúng trong câu hỏi). */
export interface Card { readonly pair: number; readonly content: RichText }

/** Bàn đã chia. */
export interface Board { readonly left: readonly Card[]; readonly right: readonly Card[] }

/** Kết quả một lần chạm vế phải. */
export type MatchResult = { readonly kind: "match"; readonly left: number; readonly right: number; readonly done: boolean } | { readonly kind: "miss"; readonly left: number; readonly right: number } | { readonly kind: "ignored" };

/** Chia bàn: vế phải xáo; nếu xáo trùng hệt thứ tự gốc (với ≥ 2 cặp) thì xoay một nấc để luôn phải suy nghĩ. */
export function dealBoard(q: PairsQuestion, rng: Rng): Board {
  const left = q.pairs.map((p, i): Card => ({ pair: i, content: p.left }));
  const bag = q.pairs.map((p, i): Card => ({ pair: i, content: p.right }));
  const right: Card[] = [];
  while (bag.length > 0) right.push(...bag.splice(rng.int(bag.length), 1)); // rút đều từ túi = hoán vị không lệch
  const unchanged = right.every((c, i) => c.pair === i);
  return { left, right: unchanged && right.length > 1 ? [...right.slice(1), ...right.slice(0, 1)] : right };
}

/** Trạng thái chơi của một bàn. */
export interface MatchState {
  /** Thẻ trái đang chọn (-1 = chưa). */
  readonly selected: () => number;
  readonly isMatched: (side: "left" | "right", index: number) => boolean;
  /** Chọn (hoặc bỏ chọn) một thẻ trái chưa ghép. */
  selectLeft(index: number): void;
  /** Chạm thẻ phải: ghép nếu đúng cặp với thẻ trái đang chọn. */
  tryRight(index: number): MatchResult;
}

/** Tạo trạng thái chơi. */
export function createMatchState(board: Board): MatchState {
  const doneLeft = new Set<number>();
  const doneRight = new Set<number>();
  let selected = -1;
  return {
    selected: () => selected,
    isMatched: (side, i) => (side === "left" ? doneLeft : doneRight).has(i),
    selectLeft(i) { if (!doneLeft.has(i) && i >= 0 && i < board.left.length) selected = selected === i ? -1 : i; },
    tryRight(j) {
      const l = board.left.at(selected);
      const r = board.right.at(j);
      if (selected < 0 || !l || !r || doneRight.has(j)) return { kind: "ignored" };
      const left = selected;
      selected = -1;
      if (l.pair !== r.pair) return { kind: "miss", left, right: j };
      doneLeft.add(left);
      doneRight.add(j);
      return { kind: "match", left, right: j, done: doneLeft.size === board.left.length };
    },
  };
}
