/**
 * @file 05-source/frontend/games/radar-spotlight/src/logic/path.ts
 * @purpose Toán thuần của đèn pha: chuỗi thẻ đèn ghé qua (kết thúc ở bạn đã quyết định, không ghé bạn đó sớm hơn, không đứng yên) và thời gian mỗi bước tăng dần (chậm dần = hồi hộp)
 * @exports sweepPath, hopDurations
 * @reuses contracts (Rng)
 * @standards rule 1 (kết quả có trước; đường đi chỉ để diễn), ALG-01 (Rng tiêm vào), CC-04
 * @change openspec/changes/game-radar-spotlight
 */
import type { Rng } from "@classplay/contracts";

/** Độ tăng thời gian giữa hai bước liên tiếp (bước k nặng 1 + k·SLOWDOWN). */
const SLOWDOWN = 0.6;

/** Chọn ngẫu nhiên một thẻ trong [0, count) trừ các thẻ `skip` (đã sắp tăng dần, không trùng). */
function pickExcept(count: number, skip: readonly number[], rng: Rng): number {
  let r = rng.int(count - skip.length);
  for (const s of skip) if (r >= s) r += 1;
  return r;
}

/** `hops` bước ngẫu nhiên qua các bạn khác rồi dừng ở `chosen`. */
export function sweepPath(count: number, chosen: number, rng: Rng, hops: number): readonly number[] {
  const path: number[] = [];
  let prev = -1;
  for (let k = 0; k < hops; k += 1) {
    const skip = [...new Set([chosen, prev].filter((i) => i >= 0))].sort((a, b) => a - b);
    if (count - skip.length <= 0) break;
    prev = pickExcept(count, skip, rng);
    path.push(prev);
  }
  path.push(chosen);
  return path;
}

/** `n` khoảng thời gian tăng dần, tổng bằng `total` giây. */
export function hopDurations(n: number, total: number): readonly number[] {
  const weights = Array.from({ length: n }, (_, k) => 1 + k * SLOWDOWN);
  const sum = weights.reduce((a, b) => a + b, 0);
  return weights.map((w) => (total * w) / sum);
}
