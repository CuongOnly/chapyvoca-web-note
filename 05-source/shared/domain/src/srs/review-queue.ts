/**
 * @file 05-source/shared/domain/src/srs/review-queue.ts
 * @purpose Hàng đợi ôn tập (chuyển từ SyncLearn build_review_queue): tầng 0 = cần ôn, 1 = chưa học, 2 = đến hạn, 3 = chưa đến hạn (chỉ để lấp chỗ); xáo trong từng tầng bằng Fisher–Yates trên Rng truyền vào ("chống học vẹt": không bao giờ cùng thứ tự)
 * @exports reviewQueue, tierOf, SrsTier, TIER, QueueContext
 * @reuses contracts (Rng), srs/srs-ladder (SrsProgress)
 * @standards ALG (xáo không lệch bằng rng.int), CC-04 (Rng/now truyền vào), ADR-0015
 * @change openspec/changes/zh-learning
 */
import type { Rng } from "@classplay/contracts";
import type { SrsProgress } from "./srs-ladder";

/** Các tầng (nhỏ = ôn trước). */
export const TIER = { review: 0, fresh: 1, due: 2, later: 3 } as const;
/** Tầng ưu tiên. */
export type SrsTier = (typeof TIER)[keyof typeof TIER];
const ORDER: readonly SrsTier[] = [TIER.review, TIER.fresh, TIER.due, TIER.later];

/** Tầng của một mục. */
export function tierOf(p: SrsProgress | undefined, now: number): SrsTier {
  if (!p || p.status === "new") return TIER.fresh;
  if (p.status === "needs_review") return TIER.review;
  return p.dueAt === null || p.dueAt <= now ? TIER.due : TIER.later;
}

/** Fisher–Yates (Durstenfeld) trên bản sao, chỉ số không lệch từ rng.int. */
function shuffled<T>(items: readonly T[], rng: Rng): T[] {
  const a = [...items];
  for (let i = a.length - 1; i > 0; i -= 1) {
    const j = rng.int(i + 1);
    const x = a.at(i);
    const y = a.at(j);
    if (x === undefined || y === undefined || i === j) continue;
    a.splice(i, 1, y);
    a.splice(j, 1, x);
  }
  return a;
}

/** Ngữ cảnh chọn: tiến độ từng mục, thời điểm, Rng. */
export interface QueueContext<Id> { readonly progressOf: (id: Id) => SrsProgress | undefined; readonly now: number; readonly rng: Rng }

/** Tối đa `limit` mục theo thứ tự tầng, xáo trong mỗi tầng. */
export function reviewQueue<Id>(candidates: readonly Id[], ctx: QueueContext<Id>, limit: number): Id[] {
  const tiers = new Map<SrsTier, Id[]>(ORDER.map((t) => [t, []]));
  for (const id of candidates) tiers.get(tierOf(ctx.progressOf(id), ctx.now))?.push(id);
  return ORDER.flatMap((t) => shuffled(tiers.get(t) ?? [], ctx.rng)).slice(0, Math.max(0, limit));
}
