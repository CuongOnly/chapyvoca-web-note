/**
 * @file 05-source/shared/domain/src/scoring/totals.ts
 * @purpose Team/student totals derived from points.awarded events (overrides already skipped by foldEvents)
 * @exports Totals, totalsFold
 * @reuses events/replay (Fold)
 * @standards ALG-10, spec scoring (no mutable counters), rule 6
 * @change openspec/changes/domain-core
 */
import type { StudentId, TeamId } from "@classplay/contracts";
import type { Fold } from "../events/replay";

/** Derived totals. */
export interface Totals {
  readonly teams: ReadonlyMap<TeamId, number>;
  readonly students: ReadonlyMap<StudentId, number>;
}

const add = <K>(m: ReadonlyMap<K, number>, k: K, v: number): ReadonlyMap<K, number> => new Map(m).set(k, (m.get(k) ?? 0) + v);

/** Fold for team and student totals. */
export const totalsFold: Fold<Totals> = {
  initial: { teams: new Map(), students: new Map() },
  step(state, e) {
    if (e.type !== "points.awarded") return state;
    const { teamId, studentId, points } = e.payload;
    return { teams: add(state.teams, teamId, points), students: studentId ? add(state.students, studentId, points) : state.students };
  },
};
