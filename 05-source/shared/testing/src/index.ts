/**
 * @file 05-source/shared/testing/src/index.ts
 * @purpose Barrel của bộ công cụ test (chỉ dùng khi phát triển, không bao giờ vào mã chạy): dữ liệu giả, GameContext giả, đếm listener, bộ test hợp đồng game
 * @exports sid, tid, qid, rt, fakeStudents, fakeTeams, mcqQuestion, pairsQuestion, fakeRng, fakeAudio, fakeI18n, fakeQuality, createTestGameContext, TestProbe, TestContextOptions, watchListeners, ListenerWatch, describeGameConformance, ConformanceOptions
 * @reuses ./fixtures, ./fakes, ./perf, ./conformance
 * @standards TS-07, CC-13
 * @change openspec/changes/testing-kit
 */
export { fakeStudents, fakeTeams, mcqQuestion, pairsQuestion, qid, rt, sid, tid } from "./fixtures/builders";
export { fakeAudio, fakeI18n, fakeQuality, fakeRng } from "./fakes/fakes";
export { createTestGameContext } from "./fakes/test-game-context";
export type { TestContextOptions, TestProbe } from "./fakes/test-game-context";
export { watchListeners } from "./perf/leak-check";
export type { ListenerWatch } from "./perf/leak-check";
export { describeGameConformance } from "./conformance/game-conformance";
export type { ConformanceOptions } from "./conformance/game-conformance";
