/**
 * @file 05-source/frontend/app-classroom/src/features/zh-arcade/srs-feed.ts
 * @purpose Nối trò chơi với trí nhớ (SRS): chọn từ cho ván chơi theo hàng đợi ôn (cần ôn → mới → đến hạn → chưa đến hạn, xáo trong tầng) để từ yếu được chơi trước; mỗi câu trả lời trong trò chơi ghi lại tiến độ của từ (recordReview, tuần tự theo từ) — XP trò chơi vẫn chỉ cộng
 * @exports pickWords, PickContext, recordAnswer, GAME_POOL
 * @reuses domain (reviewQueue, recordReview, SrsProgress), contracts (Rng), app/learner, arcade-logic (ArcadeWord)
 * @standards ALG (hàng đợi + Rng truyền vào), rule 6, ADR-0015
 * @change openspec/changes/zh-games-plus
 */
import type { Rng } from "@classplay/contracts";
import { recordReview, reviewQueue, type SrsProgress } from "@classplay/domain";
import { learner } from "../../app/learner";
import type { ArcadeWord } from "./arcade-logic";

/** Số từ đưa vào một ván (đủ cho mọi trò, kể cả bong bóng 60 s). */
export const GAME_POOL = 40;

/** Trí nhớ + giờ + Rng cho việc chọn từ. */
export interface PickContext { readonly progress: ReadonlyMap<number, SrsProgress>; readonly now: number; readonly rng: Rng }

/** Từ cho ván chơi: từ yếu/đến hạn trước (thuần). */
export function pickWords<W extends ArcadeWord>(words: readonly W[], { progress, now, rng }: PickContext, n = GAME_POOL): W[] {
  const byId = new Map(words.map((w) => [w.id, w]));
  return reviewQueue([...byId.keys()], { progressOf: (id) => progress.get(id), now, rng }, n).flatMap((id) => byId.get(id) ?? []);
}

/** Hàng đợi ghi theo từ: hai câu trả lời cùng từ không ghi đè nhau (đọc → sửa → ghi tuần tự). */
const pending = new Map<number, Promise<void>>();

async function write(wordId: number, correct: boolean): Promise<void> {
  try {
    const old = (await learner().progressGet("vocab", wordId)) ?? null;
    await learner().saveProgress("vocab", wordId, recordReview(old, correct, Date.now()));
  } catch {
    // không có IndexedDB → bỏ qua (không chặn trò chơi)
  }
}

/** Ghi một câu trả lời trong trò chơi vào tiến độ từ vựng (nối sau lần ghi trước của cùng từ). */
export function recordAnswer(wordId: number, correct: boolean): Promise<void> {
  const next = (pending.get(wordId) ?? Promise.resolve()).then(() => write(wordId, correct));
  pending.set(wordId, next);
  void next.then(() => { if (pending.get(wordId) === next) pending.delete(wordId); });
  return next;
}
