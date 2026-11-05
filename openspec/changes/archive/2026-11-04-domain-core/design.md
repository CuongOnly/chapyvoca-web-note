## Interfaces (`05-source/shared/domain/src`, exported via `index.ts`; no DOM, no Date.now, no Math.random — lint-enforced)

```ts
// fixed-point/fixed-point.ts — ALG-01
export const SCALE = 1_000_000;                                   // weights and probabilities ×10⁶ (integers)
export function toPpm(numerator: number, denominator: number): number;   // floor(n·1e6/d), exact integer maths
export function ppmToProbability(ppm: number): number;           // for UI/contracts only

// rng/splitmix32.ts, rng/seeded-rng.ts, rng/bounded-int.ts — ALG-02, ALG-03
export type Seed = readonly [number, number, number, number];    // 128 bits, logged in game.started
export function expandSeed(seed32: number): Seed;                // SplitMix32
export function createSeededRng(seed: Seed): Rng & { nextU32(): number };   // xoshiro128**; next() = u32 / 2³²
export function boundedInt(nextU32: () => number, n: number): number;       // Lemire multiply + rejection; 1 ≤ n ≤ 2³² (exact 64-bit product via 16-bit halves)

// selection/* — ALG-01, 04, 05; GAME-DESIGN-RULES §4
export interface Candidate { readonly id: StudentId; readonly calls: number; readonly turnsSince: number | null }  // c_i, h_i (null = never)
export function weightedPick(weights: readonly number[], rng: Rng): number;   // index; int weights, prefix sums + binary search
export function uniformWeights(n: number): readonly number[];
export interface BalancedParams { readonly alphaPpm: number; readonly betaPpm: number; readonly k: number; readonly wMinPpm: number } // defaults 1e6, 5e4, 3, 1e5
export function balancedWeights(cs: readonly Candidate[], p?: BalancedParams): readonly number[];   // every weight ≥ 1
export interface CycleBag { readonly order: readonly StudentId[]; readonly next: number; readonly lastOfPrevious: StudentId | null }
export function nextFromBag(bag: CycleBag | null, present: readonly StudentId[], exclude: ReadonlySet<StudentId>, rng: Rng): { readonly id: StudentId; readonly bag: CycleBag } | null;
export function heatOf(probabilities: ReadonlyMap<StudentId, number>, n: number): ReadonlyMap<StudentId, HeatState>; // <0.5/n recent, >1.5/n due
export interface SelectionDeps { readonly rng: Rng; readonly log: EventLog; readonly present: () => readonly StudentId[]; readonly mode?: SelectionMode; readonly params?: BalancedParams }
export function createSelectionService(deps: SelectionDeps): SelectionService;    // contracts.SelectionService

// events/* — ALG-09, ALG-10
export interface Hlc { readonly wallMs: number; readonly counter: number }
export function tickHlc(local: Hlc, wallMs: number): Hlc;  export function mergeHlc(local: Hlc, remote: Hlc, wallMs: number): Hlc;
export function compareEvents(a: ClassEvent, b: ClassEvent): number;   // hlc, then deviceId, then seq
export interface EventLog {
  append<T extends EventType>(type: T, payload: PayloadOf<T>): ClassEvent;  // stamps deviceId, seq, hlc, sessionId
  ingest(event: ClassEvent): boolean;                                       // false = duplicate deviceId:seq
  all(): readonly ClassEvent[];   subscribe(listener: (e: ClassEvent) => void): () => void;
}
export function createEventLog(opts: { readonly deviceId: string; readonly sessionId: string; readonly clock: Clock }): EventLog;
export interface Fold<S> { readonly initial: S; step(state: S, e: ClassEvent): S }
export function foldEvents<S>(events: readonly ClassEvent[], fold: Fold<S>): S;  // skips events targeted by override.applied

// scoring/* — rule 6, spec scoring
export type AwardError = 'negative_points' | 'not_integer' | 'too_many_points' | 'no_team';
export function checkAward(input: AwardInput, teamOf: (s: StudentId) => TeamId | undefined): Result<PointsPayload, AwardError>;
export const totalsFold: Fold<Totals>;  export interface Totals { readonly teams: ReadonlyMap<TeamId, number>; readonly students: ReadonlyMap<StudentId, number> }

// clock/clock.ts
export function createFixedClock(startMs?: number, stepMs?: number): Clock;   // tests; host injects the real monotonic clock
```

Schema fix (`schemas/src/event.schema.ts`): `points.awarded` = {questionId, teamId, studentId?, points 0–1000, role primary|assist|rebound|volunteer, verdict}; `answer.judged.verdict` = contracts `Verdict` (correct|partial|incorrect|skipped|timeout).

## Reuse check
| Need | Existing | Decision |
|---|---|---|
| Rng / Clock / SelectionService / AwardInput types | contracts | reuse exactly |
| Event shapes, Result | schemas (eventSchema, ClassEvent, Result) | reuse; domain imports schemas |
| Weighted choice | — | ONE `weightedPick` used by uniform + balanced (ALG-01 owner) |

## Rejected approaches
- Float weights (`Math.random() * Σw`) — drift + modulo bias; integers ×10⁶ (ALG-01).
- `x % n` — biased toward low indices (ALG-02). BigInt Lemire — unnecessary: 16-bit split keeps every partial product exact; n ≤ 2²⁰ was too small for balanced Σw (n·10⁶).
- Persisted mutable counters for totals — totals are a fold over events (spec scoring).

## Budgets
- domain ≤ 6 KB gzip; draw O(n) build + O(log n) pick; fold O(1) per event; fairness sim test < 3 s.
