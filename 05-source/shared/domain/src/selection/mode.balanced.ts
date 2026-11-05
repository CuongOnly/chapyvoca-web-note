/**
 * @file 05-source/shared/domain/src/selection/mode.balanced.ts
 * @purpose Balanced weights w = max(w_min, 1/(1+α·c)) · cd in integer ppm (GAME-DESIGN-RULES §4); nobody ever reaches 0
 * @exports Candidate, BalancedParams, DEFAULT_BALANCED, balancedWeights
 * @reuses fixed-point (SCALE)
 * @standards ALG-01, ALG-05, TS-08
 * @change openspec/changes/domain-core
 */
import type { StudentId } from "@classplay/contracts";
import { SCALE } from "../fixed-point/fixed-point";

/** One present student: c_i = primary calls this session, h_i = turns since last call (null = never). */
export interface Candidate {
  readonly id: StudentId;
  readonly calls: number;
  readonly turnsSince: number | null;
}

/** α, β and w_min in ppm; K in turns. */
export interface BalancedParams {
  readonly alphaPpm: number;
  readonly betaPpm: number;
  readonly k: number;
  readonly wMinPpm: number;
}

/** Defaults: α=1, β=0.05, K=3, w_min=0.1. */
export const DEFAULT_BALANCED: BalancedParams = { alphaPpm: SCALE, betaPpm: 50_000, k: 3, wMinPpm: 100_000 };

/** Integer weights ≥ 1 for every candidate. */
export function balancedWeights(cs: readonly Candidate[], p: BalancedParams = DEFAULT_BALANCED): readonly number[] {
  return cs.map((c) => {
    const base = Math.max(p.wMinPpm, Math.floor((SCALE * SCALE) / (SCALE + p.alphaPpm * c.calls)));
    const coolingDown = c.turnsSince !== null && c.turnsSince <= p.k;
    return Math.max(1, coolingDown ? Math.floor((base * p.betaPpm) / SCALE) : base);
  });
}
