/**
 * @file 05-source/shared/domain/src/fixed-point/fixed-point.ts
 * @purpose Fixed-point integer helpers (scale 1e6) for weights and probabilities — no float drift in selection
 * @exports SCALE, toPpm, ppmToProbability
 * @reuses -
 * @standards ALG-01, TS-08, CC-06
 * @change openspec/changes/domain-core
 */

/** Weights and probabilities are integers in parts-per-million. */
export const SCALE = 1_000_000;

/** floor(numerator · SCALE / denominator) with integer inputs; 0 when the denominator is 0. */
export function toPpm(numerator: number, denominator: number): number {
  if (denominator === 0) return 0;
  return Math.floor((numerator * SCALE) / denominator);
}

/** ppm → probability in [0, 1] (for UI and the contracts' DrawResult only). */
export function ppmToProbability(ppm: number): number {
  return ppm / SCALE;
}
