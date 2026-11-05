/**
 * @file 05-source/shared/domain/src/selection/heat.ts
 * @purpose Heat chip per student from probabilities: recent (< ½ of fair share), due (> 1½), else neutral
 * @exports heatOf
 * @reuses -
 * @standards ALG-05, DESIGN-SYSTEM §3 (chip always paired with a shape)
 * @change openspec/changes/domain-core
 */
import type { HeatState, StudentId } from "@classplay/contracts";

/** Below half of the fair share → recent; above one and a half → due. */
const RECENT_BELOW = 0.5;
const DUE_ABOVE = 1.5;

/** Classify each probability (ppm) against the fair share 1/n. */
export function heatOf(ppm: ReadonlyMap<StudentId, number>, total: number): ReadonlyMap<StudentId, HeatState> {
  const n = ppm.size;
  const out = new Map<StudentId, HeatState>();
  for (const [id, w] of ppm) {
    const share = total === 0 ? 1 : (w * n) / total; // p / (1/n)
    out.set(id, share < RECENT_BELOW ? "recent" : share > DUE_ABOVE ? "due" : "neutral");
  }
  return out;
}
