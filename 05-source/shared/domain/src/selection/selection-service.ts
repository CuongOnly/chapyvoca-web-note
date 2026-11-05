/**
 * @file 05-source/shared/domain/src/selection/selection-service.ts
 * @purpose contracts.SelectionService: decide now (uniform | cycle | balanced), append ONE draw.made per pick, then return frozen results
 * @exports SelectionDeps, createSelectionService
 * @reuses weighted-pick, mode.uniform, mode.balanced, mode.cycle, heat, events/event-log, fixed-point
 * @standards rule 1 (decide first, animate after), ALG-01, ALG-04, ALG-05, spec student-selection
 * @change openspec/changes/domain-core
 */
import type { DrawResult, HeatState, Rng, SelectionMode, SelectionService, StudentId } from "@classplay/contracts";
import type { EventLog } from "../events/event-log";
import { SCALE, toPpm } from "../fixed-point/fixed-point";
import { heatOf } from "./heat";
import { balancedWeights, DEFAULT_BALANCED, type BalancedParams, type Candidate } from "./mode.balanced";
import { nextFromBag, type CycleBag } from "./mode.cycle";
import { uniformWeights } from "./mode.uniform";
import { weightedPick } from "./weighted-pick";

/** What the service needs from the host. */
export interface SelectionDeps {
  readonly rng: Rng;
  readonly log: EventLog;
  /** Present students right now (attendance). */
  readonly present: () => readonly StudentId[];
  readonly mode?: SelectionMode;
  readonly params?: BalancedParams;
}

/** A decision: ppm for the audit event, exact fraction for the DrawResult. */
interface Pick { readonly id: StudentId; readonly weight: number; readonly total: number }

/** Mutable per-session history (calls and last turn per student). */
interface History { readonly calls: Map<StudentId, number>; readonly lastTurn: Map<StudentId, number>; turn: number; bag: CycleBag | null }

const candidates = (ids: readonly StudentId[], h: History): Candidate[] =>
  ids.map((id) => {
    const last = h.lastTurn.get(id);
    return { id, calls: h.calls.get(id) ?? 0, turnsSince: last === undefined ? null : h.turn - last };
  });

interface Ctx { readonly deps: SelectionDeps; readonly h: History }

/** One decision among `eligible` for `mode`; a cycle pick also returns the new bag (the caller stores it). */
function pickOne(mode: SelectionMode, eligible: readonly StudentId[], exclude: ReadonlySet<StudentId>, { deps, h }: Ctx): { readonly pick: Pick; readonly bag?: CycleBag } | null {
  if (eligible.length === 0) return null;
  if (mode === "cycle") {
    const r = nextFromBag(h.bag, deps.present(), exclude, deps.rng);
    return r ? { pick: { id: r.id, weight: 1, total: r.eligible }, bag: r.bag } : null;
  }
  const weights = mode === "balanced" ? balancedWeights(candidates(eligible, h), deps.params ?? DEFAULT_BALANCED) : uniformWeights(eligible.length);
  const index = weightedPick(weights, deps.rng);
  const total = weights.reduce((a, b) => a + b, 0);
  const id = eligible.at(index);
  return id === undefined ? null : { pick: { id, weight: weights.at(index) ?? 0, total } };
}

/** Record the pick in history and the event log; returns the frozen DrawResult. */
function commit(pick: Pick, mode: SelectionMode, { deps, h }: Ctx): DrawResult {
  h.calls.set(pick.id, (h.calls.get(pick.id) ?? 0) + 1);
  h.lastTurn.set(pick.id, h.turn);
  const e = deps.log.append("draw.made", { studentId: pick.id, mode, probabilityPpm: toPpm(pick.weight, pick.total) });
  return Object.freeze({ drawId: `${e.deviceId}:${String(e.seq)}`, studentId: pick.id, mode, probability: pick.weight / pick.total });
}

/** Selection service over injected Rng, event log and attendance. */
export function createSelectionService(deps: SelectionDeps): SelectionService {
  const h: History = { calls: new Map(), lastTurn: new Map(), turn: 0, bag: null };
  const ctx: Ctx = { deps, h };
  /** Up to `count` distinct picks; stops early when nobody eligible is left. */
  const drawMany = (mode: SelectionMode, count: number, exclude: Set<StudentId>): DrawResult[] => {
    const results: DrawResult[] = [];
    for (let i = 0; i < count; i += 1) {
      const decided = pickOne(mode, deps.present().filter((s) => !exclude.has(s)), exclude, ctx);
      if (!decided) break;
      if (decided.bag) h.bag = decided.bag;
      results.push(commit(decided.pick, mode, ctx));
      exclude.add(decided.pick.id);
    }
    return results;
  };
  return {
    draw(options) {
      h.turn += 1;
      const mode = options?.mode ?? deps.mode ?? "uniform";
      return Object.freeze(drawMany(mode, options?.count ?? 1, new Set(options?.exclude ?? [])));
    },
    heat(): ReadonlyMap<StudentId, HeatState> {
      const present = deps.present();
      const w = balancedWeights(candidates(present, h), deps.params ?? DEFAULT_BALANCED);
      return heatOf(new Map(present.map((id, i) => [id, w.at(i) ?? SCALE])), w.reduce((a, b) => a + b, 0));
    },
  };
}
