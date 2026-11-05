/**
 * @file 05-source/shared/domain/src/index.ts
 * @purpose Barrel: the public domain use-cases (pure, deterministic; inject Rng/Clock)
 * @exports fixed-point, clock, rng, selection, events, scoring (answers/search/timing → domain-answers; turn machine → turn-flow)
 * @reuses -
 * @standards TS-07 (public surface only), CC-01
 * @change openspec/changes/domain-core
 */
export { ppmToProbability, SCALE, toPpm } from "./fixed-point/fixed-point";
export { createFixedClock } from "./clock/clock";
export { expandSeed } from "./rng/splitmix32";
export type { Seed } from "./rng/splitmix32";
export { boundedInt, MAX_BOUND } from "./rng/bounded-int";
export { createSeededRng } from "./rng/seeded-rng";
export type { SeededRng } from "./rng/seeded-rng";
export { weightedPick } from "./selection/weighted-pick";
export { uniformWeights } from "./selection/mode.uniform";
export { balancedWeights, DEFAULT_BALANCED } from "./selection/mode.balanced";
export type { BalancedParams, Candidate } from "./selection/mode.balanced";
export { nextFromBag } from "./selection/mode.cycle";
export type { CycleBag } from "./selection/mode.cycle";
export { heatOf } from "./selection/heat";
export { createSelectionService } from "./selection/selection-service";
export type { SelectionDeps } from "./selection/selection-service";
export { compareEvents, MAX_COUNTER, mergeHlc, tickHlc } from "./events/hlc";
export type { Hlc } from "./events/hlc";
export { createEventLog } from "./events/event-log";
export type { EventLog, EventLogOptions } from "./events/event-log";
export { foldEvents } from "./events/replay";
export type { Fold } from "./events/replay";
export { checkAward, MAX_POINTS } from "./scoring/award-policy";
export type { AwardError } from "./scoring/award-policy";
export { totalsFold } from "./scoring/totals";
export type { Totals } from "./scoring/totals";
