/**
 * @file 05-source/shared/domain/src/selection/mode.uniform.ts
 * @purpose Weights for uniform mode (default): every present student the same integer weight
 * @exports uniformWeights
 * @reuses fixed-point (SCALE)
 * @standards ALG-01, GAME-DESIGN-RULES §4
 * @change openspec/changes/domain-core
 */
import { SCALE } from "../fixed-point/fixed-point";

/** n equal integer weights (p_i = 1/n exactly). */
export function uniformWeights(n: number): readonly number[] {
  return new Array<number>(n).fill(SCALE);
}
