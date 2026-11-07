/**
 * @file 05-source/frontend/app-classroom/src/routes/review/review-model.ts
 * @purpose Phiên ôn thẻ (từ vựng, mẫu câu, ngữ pháp): lấy hàng đợi SRS (cần ôn → mới → đến hạn → chưa đến hạn, xáo bằng Rng), ghi từng câu trả lời (recordReview → kho người học), cộng XP chỉ dương, kết thúc ghi một dòng hoạt động
 * @exports ReviewSession, startSession, answer, finishSession, newRng, REVIEW_SIZES
 * @reuses domain (reviewQueue, recordReview, REVIEW_XP, createSeededRng, expandSeed), app/learner, @classplay/content/zh (ZhVocab)
 * @standards rule 1 (quyết định thứ tự trước khi hiện), rule 6 (XP ≥ 0), ALG (Rng không lệch), ADR-0015
 * @change openspec/changes/zh-learning
 */
import type { LearnKind } from "@classplay/schemas";
import { createSeededRng, expandSeed, recordReview, REVIEW_XP, reviewQueue } from "@classplay/domain";
import { awardXp, learner } from "../../app/learner";
import type { ReviewCard } from "./review-cards";

/** Số thẻ mỗi phiên. */
export const REVIEW_SIZES = [10, 20, 30] as const;

/** Một phiên ôn. */
export interface ReviewSession { readonly cards: readonly ReviewCard[]; readonly index: number; readonly remembered: number; readonly xp: number }

/** Rng mới cho mỗi phiên (hạt giống từ crypto). */
export function newRng(): ReturnType<typeof createSeededRng> {
  const seed = new Uint32Array(1);
  crypto.getRandomValues(seed);
  return createSeededRng(expandSeed(seed[0] ?? 1));
}

/** Tạo phiên từ các thẻ của một nguồn (chỉ mục có sao nếu `starredOnly`). */
export async function startSession(cards: readonly ReviewCard[], kind: LearnKind, size: number, starredOnly: boolean): Promise<ReviewSession> {
  const progress = await learner().progressOf(kind);
  const pool = starredOnly ? cards.filter((w) => progress.get(w.id)?.flagged) : cards;
  const byId = new Map(pool.map((w) => [w.id, w]));
  const ids = reviewQueue([...byId.keys()], { progressOf: (id) => progress.get(id), now: Date.now(), rng: newRng() }, size);
  return { cards: ids.flatMap((id) => byId.get(id) ?? []), index: 0, remembered: 0, xp: 0 };
}

/** Ghi câu trả lời cho thẻ hiện tại → phiên kế tiếp. */
export async function answer(s: ReviewSession, remembered: boolean): Promise<ReviewSession> {
  const card = s.cards.at(s.index);
  if (!card) return s;
  const old = (await learner().progressGet(card.kind, card.id)) ?? null;
  await learner().saveProgress(card.kind, card.id, recordReview(old, remembered, Date.now()));
  const gain = remembered ? REVIEW_XP.remembered : REVIEW_XP.practised;
  return { ...s, index: s.index + 1, remembered: s.remembered + (remembered ? 1 : 0), xp: s.xp + gain };
}

/** Kết thúc: một dòng hoạt động + báo cập nhật. */
export async function finishSession(s: ReviewSession, label: string): Promise<void> {
  if (s.index === 0) return;
  await awardXp("review", label, s.xp);
}
