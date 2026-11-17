/**
 * @file 05-source/shared/testing/src/fakes/test-game-context.ts
 * @purpose GameContext đầy đủ cho test game: học sinh/tổ/câu hỏi giả, selection đếm lượt draw, scores ghi điểm (và đánh dấu điểm âm), emit ghi sự kiện — cùng một bộ cho mọi game (thay các fake-context riêng)
 * @exports TestProbe, TestContextOptions, createTestGameContext
 * @reuses contracts (GameContext, Question, DrawResult, AwardInput, GameEvent), fixtures/builders, fakes/fakes
 * @standards CC-13, TS-03 (dữ liệu giả), rule 6 (bắt điểm âm)
 * @change openspec/changes/testing-kit
 */
import type { AudioCue, AwardInput, DrawResult, GameContext, GameEvent, GradeBand, QualityTier, Question } from "@classplay/contracts";
import { fakeAudio, fakeI18n, fakeQuality, fakeRng } from "./fakes";
import { fakeStudents, fakeTeams } from "../fixtures/builders";

/** Những gì game đã làm với ngữ cảnh. */
export interface TestProbe { draws: number; readonly awards: AwardInput[]; readonly events: GameEvent[]; readonly cues: AudioCue[]; negativeAwards: number }

/** Tuỳ chọn. */
export interface TestContextOptions {
  readonly container?: HTMLElement;
  readonly signal?: AbortSignal;
  readonly students?: number;
  readonly teams?: number;
  readonly questions?: readonly Question[];
  readonly reducedMotion?: boolean;
  readonly tier?: QualityTier;
  readonly gradeBand?: GradeBand;
  readonly seed?: number;
}

/** Ngữ cảnh + bộ đếm. */
export function createTestGameContext(o: TestContextOptions = {}): { readonly ctx: GameContext; readonly probe: TestProbe; readonly container: HTMLElement } {
  const container = o.container ?? document.createElement("div");
  const students = fakeStudents(o.students ?? 6, o.teams ?? 2);
  const probe: TestProbe = { draws: 0, awards: [], events: [], cues: [], negativeAwards: 0 };
  const qs = o.questions ?? [];
  let qi = 0;
  const draw = (): readonly DrawResult[] => {
    const s = students.at(probe.draws % Math.max(1, students.length));
    probe.draws += 1;
    return s ? [{ drawId: `d${String(probe.draws)}`, studentId: s.id, mode: "balanced", probability: 1 / students.length }] : [];
  };
  const ctx: GameContext = {
    container, signal: o.signal ?? new AbortController().signal, students, teams: fakeTeams(o.teams ?? 2),
    questions: { next: () => { const q = qs.at(qi % Math.max(1, qs.length)) ?? null; qi += 1; return q; }, byId: (id) => qs.find((q) => q.id === id) },
    selection: { draw, heat: () => new Map() },
    scores: { award: (a) => { if (a.points < 0) probe.negativeAwards += 1; probe.awards.push(a); } },
    rng: fakeRng(o.seed), clock: { now: () => performance.now() }, audio: fakeAudio(probe.cues), i18n: fakeI18n(), quality: fakeQuality(o.tier),
    assets: { url: () => null },
    theme: { gradeBand: o.gradeBand ?? "g3-5", intensity: "normal", reducedMotion: o.reducedMotion ?? false },
    settings: {}, emit: (e) => { probe.events.push(e); },
  };
  return { ctx, probe, container };
}
