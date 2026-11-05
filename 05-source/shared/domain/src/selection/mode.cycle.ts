/**
 * @file 05-source/shared/domain/src/selection/mode.cycle.ts
 * @purpose Shuffle-bag cycle mode: everyone once per round (Fisher–Yates via Rng); the last of a round never opens the next
 * @exports CycleBag, nextFromBag
 * @reuses contracts.Rng
 * @standards ALG-04, CC-07
 * @change openspec/changes/domain-core
 */
import type { Rng, StudentId } from "@classplay/contracts";

/** Remaining students of the current round + the last one drawn. */
export interface CycleBag {
  readonly remaining: readonly StudentId[];
  readonly last: StudentId | null;
}

/** Durstenfeld shuffle with unbiased indices; avoids `last` in first position by one swap. */
function shuffle(ids: readonly StudentId[], rng: Rng, last: StudentId | null): StudentId[] {
  const a = [...ids];
  const swap = (i: number, j: number): void => {
    const x = a.at(i);
    const y = a.at(j);
    if (x === undefined || y === undefined || i === j) return;
    a.splice(i, 1, y);
    a.splice(j, 1, x);
  };
  for (let i = a.length - 1; i > 0; i -= 1) swap(i, rng.int(i + 1));
  if (a.length > 1 && a.at(0) === last) swap(0, 1 + rng.int(a.length - 1));
  return a;
}

/**
 * Next student from the bag. A new round starts only when no present student is left in the bag;
 * excluded students stay in the bag for later. Returns the pick, its probability (1/eligible) and the new bag.
 */
export function nextFromBag(
  bag: CycleBag | null, present: readonly StudentId[], exclude: ReadonlySet<StudentId>, rng: Rng,
): { readonly id: StudentId; readonly eligible: number; readonly bag: CycleBag } | null {
  const presentSet = new Set(present);
  const last = bag?.last ?? null;
  let remaining = (bag?.remaining ?? []).filter((id) => presentSet.has(id));
  const fresh = remaining.length === 0;
  if (fresh) remaining = shuffle(present, rng, last);
  const eligible = remaining.filter((id) => !exclude.has(id));
  // A new round never opens with last round's final student (even when earlier slots are excluded).
  const id = (fresh ? eligible.find((s) => s !== last) : undefined) ?? eligible.at(0);
  if (id !== undefined) return { id, eligible: eligible.length, bag: { remaining: remaining.filter((r) => r !== id), last: id } };
  // Everyone left in this round is excluded: call someone else now, keep the round as it is.
  const others = shuffle(present.filter((s) => !exclude.has(s)), rng, last);
  const other = others.at(0);
  return other === undefined ? null : { id: other, eligible: others.length, bag: { remaining, last: other } };
}
