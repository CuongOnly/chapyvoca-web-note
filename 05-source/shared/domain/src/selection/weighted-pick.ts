/**
 * @file 05-source/shared/domain/src/selection/weighted-pick.ts
 * @purpose ONE weighted pick used by all modes: integer weights, prefix sums + binary search over an unbiased int draw
 * @exports weightedPick
 * @reuses contracts.Rng (int is Lemire-unbiased)
 * @standards ALG-01, ALG-02, CC-10 (single owner)
 * @change openspec/changes/domain-core
 */
import type { Rng } from "@classplay/contracts";

/** Index chosen with probability weights[i] / Σw. Weights are non-negative integers with Σw ≥ 1. */
export function weightedPick(weights: readonly number[], rng: Rng): number {
  const prefix: number[] = [];
  let total = 0;
  for (const w of weights) {
    total += w;
    prefix.push(total);
  }
  if (total < 1) throw new RangeError("weightedPick needs a positive total weight");
  const target = rng.int(total);
  let lo = 0;
  let hi = prefix.length - 1;
  while (lo < hi) {
    const mid = (lo + hi) >>> 1;
    if ((prefix.at(mid) ?? 0) > target) hi = mid;
    else lo = mid + 1;
  }
  return lo;
}
