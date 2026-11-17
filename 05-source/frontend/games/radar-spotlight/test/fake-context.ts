// @purpose GameContext giả cho test đèn pha: selection đếm số lần draw, học sinh giả, theme tuỳ chọn.
// @standards CC-13, TS-03 (dữ liệu giả)
import type { DrawResult, GameContext, StudentId, StudentPublic, TeamId } from "@classplay/contracts";

/** Ép kiểu id thương hiệu trong test (dữ liệu giả, không qua schema). */
const sid = (s: string): StudentId => s as StudentId; // eslint-disable-line @typescript-eslint/consistent-type-assertions -- test fake
const tid = (s: string): TeamId => s as TeamId; // eslint-disable-line @typescript-eslint/consistent-type-assertions -- test fake

/** Bộ đếm cho test. */
export interface Probe { draws: number; picked: StudentId[]; errors: string[] }

/** Học sinh giả. */
export function students(n: number): StudentPublic[] {
  return Array.from({ length: n }, (_, i) => ({ id: sid(`s${String(i)}`), displayName: `Bạn ${String(i)}`, avatarId: "capy-1", teamId: tid(`t${String(i % 2)}`) }));
}

/** Ngữ cảnh giả (đèn pha): draw luôn chọn học sinh `pick` (mặc định cuối danh sách). */
export function fakeContext(opts: { container: HTMLElement; n?: number; pick?: number; reducedMotion?: boolean; signal?: AbortSignal }): { ctx: GameContext; probe: Probe } {
  const list = students(opts.n ?? 5);
  const probe: Probe = { draws: 0, picked: [], errors: [] };
  let seed = 7;
  const next = (): number => { seed = (seed * 1_103_515_245 + 12_345) % 2_147_483_648; return seed / 2_147_483_648; };
  const ctx: GameContext = {
    container: opts.container,
    signal: opts.signal ?? new AbortController().signal,
    students: list,
    teams: [{ id: tid("t0"), name: "Tổ 1", colorToken: "primary" }, { id: tid("t1"), name: "Tổ 2", colorToken: "accent" }],
    questions: { next: () => null, byId: () => undefined },
    selection: {
      draw(): readonly DrawResult[] {
        probe.draws += 1;
        const s = list.at(opts.pick ?? list.length - 1);
        if (!s) return [];
        probe.picked.push(s.id);
        return [{ drawId: `d${String(probe.draws)}`, studentId: s.id, mode: "balanced", probability: 1 / list.length }];
      },
      heat: () => new Map(),
    },
    scores: { award: () => undefined },
    rng: { next, int: (m) => Math.floor(next() * m) },
    clock: { now: () => performance.now() },
    audio: { play: () => undefined, stopAll: () => undefined },
    i18n: { locale: "vi", t: (k, p) => (p ? `${k}:${JSON.stringify(p)}` : k) },
    quality: { tier: "high", onChange: () => () => undefined },
    assets: { url: () => null },
    theme: { gradeBand: "g3-5", intensity: "normal", reducedMotion: opts.reducedMotion ?? false },
    settings: {},
    emit: (e) => { if (e.type === "game.error") probe.errors.push(e.code); },
  };
  return { ctx, probe };
}
