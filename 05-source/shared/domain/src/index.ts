/**
 * @file 05-source/shared/domain/src/index.ts
 * @purpose Barrel: the public domain use-cases (pure, deterministic; inject Rng/Clock)
 * @exports fixed-point, clock, rng, selection, events, scoring, turn (machine + policy), srs (thang ôn + hàng đợi), zh/pack-gate (khoá HSK 3+) (answers/search/timing → domain-answers)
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
export { judgementOf, POINTS } from "./turn/turn-policy";
export type { Judgement, Turn, TurnChoice } from "./turn/turn-policy";
export { turnMachine } from "./turn/turn-machine";
export type { TurnEvent, TurnInput } from "./turn/turn-machine";
export { createTurnRunner } from "./turn/turn-runner";
export type { TurnPhase, TurnRunner, TurnRunnerOptions } from "./turn/turn-runner";
export { isDue, MEMORIZED_DAYS, NEW_PROGRESS, nextInterval, recordReview, REVIEW_XP, SRS_LADDER_DAYS, toggleFlag, correctOf, isLearned } from "./srs/srs-ladder";
export type { SrsProgress, SrsStatus } from "./srs/srs-ladder";
export { reviewQueue, TIER, tierOf } from "./srs/review-queue";
export type { QueueContext, SrsTier } from "./srs/review-queue";
export { previousDay, streakDays } from "./srs/streak";
export { isLockedFile, isLockedLevel, LOCKED_LEVELS, packLevelOf, PREVIEW_GROUPS, previewIdsOf, previewRows, vocabIndexOf } from "./zh/pack-gate";
export { DEFAULT_UNLOCK_PERCENT, isLevelReachable, isSaleOpen, isTopicGroupReachable, openUpToIndex, previousLevelOf, PROGRESS_LEVELS, SALE_MODES, saleOpensAt, UNLOCK_MODES } from "./zh/access-rules";
export type { LevelGateOptions, SaleMode, UnlockMode } from "./zh/access-rules";
