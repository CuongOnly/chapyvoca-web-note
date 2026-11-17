/**
 * @file 05-source/frontend/games/picture-match/src/logic/state.ts
 * @purpose Toán thuần của Ghép ảnh – từ: chia bàn từ câu "pairs" (ảnh thứ i trong media = cặp thứ i; thiếu ảnh → dùng chữ vế trái làm "ảnh"), xáo từ bằng Rng (không trùng thứ tự gốc), tối đa 6 ô; trạng thái: chọn từ → đặt vào ảnh → khớp / chưa khớp / xong bàn
 * @exports MAX_CARDS, PictureCard, WordChip, Board, PlaceResult, dealBoard, createBoardState, BoardState
 * @reuses contracts (PairsQuestion, Rng)
 * @standards rule 1 (xáo bằng Rng tiêm vào, quyết định trước khi vẽ), ALG-01, CC-04
 * @change openspec/changes/add-picture-match
 */
import type { PairsQuestion, Rng } from "@classplay/contracts";

/** Số ô tối đa một bàn (màn chiếu vẫn đọc rõ). */
export const MAX_CARDS = 6;

/** Ô ảnh: `assetId` (null = không có ảnh → hiện `caption`). */
export interface PictureCard { readonly pair: number; readonly assetId: string | null; readonly caption: string }
/** Thẻ từ. */
export interface WordChip { readonly pair: number; readonly text: string }
/** Bàn đã chia. */
export interface Board { readonly pictures: readonly PictureCard[]; readonly words: readonly WordChip[] }

/** Kết quả đặt một từ vào một ảnh. */
export type PlaceResult = { readonly kind: "match"; readonly word: number; readonly picture: number; readonly done: boolean } | { readonly kind: "miss"; readonly word: number; readonly picture: number } | { readonly kind: "ignored" };

/** Chia bàn: ảnh theo thứ tự câu hỏi, từ xáo đều (nếu trùng hệt thứ tự gốc thì xoay một nấc). */
export function dealBoard(q: PairsQuestion, rng: Rng): Board {
  const images = (q.media ?? []).filter((m) => m.kind === "image");
  const pairs = q.pairs.slice(0, MAX_CARDS);
  const pictures = pairs.map((p, i): PictureCard => ({ pair: i, assetId: images.at(i)?.assetId ?? null, caption: images.at(i)?.alt ?? p.left.text }));
  const bag = pairs.map((p, i): WordChip => ({ pair: i, text: p.right.text }));
  const words: WordChip[] = [];
  while (bag.length > 0) words.push(...bag.splice(rng.int(bag.length), 1)); // rút đều từ túi = hoán vị không lệch
  const same = words.every((w, i) => w.pair === i);
  return { pictures, words: same && words.length > 1 ? [...words.slice(1), ...words.slice(0, 1)] : words };
}

/** Trạng thái một bàn. */
export interface BoardState {
  /** Thẻ từ đang chọn (-1 = chưa). */
  selected(): number;
  isPlaced(word: number): boolean;
  /** Chọn / bỏ chọn một từ chưa đặt. */
  select(word: number): void;
  /** Đặt từ `word` vào ảnh `picture`. */
  place(word: number, picture: number): PlaceResult;
}

/** Tạo trạng thái. */
export function createBoardState(board: Board): BoardState {
  const placed = new Set<number>();
  const filled = new Set<number>();
  let selected = -1;
  return {
    selected: () => selected,
    isPlaced: (w) => placed.has(w),
    select(w) { if (w >= 0 && w < board.words.length && !placed.has(w)) selected = selected === w ? -1 : w; },
    place(w, p) {
      const chip = board.words.at(w);
      const pic = board.pictures.at(p);
      if (!chip || !pic || placed.has(w) || filled.has(p)) return { kind: "ignored" };
      selected = -1;
      if (chip.pair !== pic.pair) return { kind: "miss", word: w, picture: p };
      placed.add(w);
      filled.add(p);
      return { kind: "match", word: w, picture: p, done: placed.size === board.words.length };
    },
  };
}
