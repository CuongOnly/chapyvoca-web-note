## Game sheet (GAME-DESIGN-RULES §7)
- id / title: `magic-wheel` / Vòng quay may mắn · goal: call on a student fairly with a fun, suspenseful moment.
- grades & subjects: all bands, any subject · requiresKinds: [] (questions arrive with turn-flow) · players 1–100.
- One turn: press Spin (button, Space, Enter, clicker PageDown/ArrowRight) → draw (logged) → wind-up → spin → settle → name card → "Spin again".
- Suspense: 4.2 s spin (calm band: 3 s); reduced/quiet: instant highlight + fade-in name.
- Points: none here (turn-flow). Low tier: no confetti, no rim lights. Teacher escape: host Exit / pick another game.
- Privacy: only displayName on the wheel (StudentPublic).

## Interfaces
```ts
// logic/wheel-math.ts (pure)
export const sliceAngle = (n: number) => 360 / n;
export function sliceAt(rotationDeg: number, n: number): number;            // which slice is under the top pointer
export function landingRotation(fromDeg: number, index: number, n: number, o: { turns: number; jitter: number }): number; // > fromDeg, lands inside slice with 15% margin
export function settleOvershoot(n: number): number;                         // ≤ 10% of a slice
export function pickSlices<T>(all: readonly T[], chosen: number, max: number, rng: Rng): { slices: readonly T[]; index: number };
// scene/wheel-view.ts — SVG build only (no decisions); scene/choreo.ts — GSAP timelines (spin, reveal, idle)
// game.ts — createWheelGame(ctx): GameInstance ; index.ts — default plugin + messages
```

## Reuse check
| Need | Existing | Decision |
|---|---|---|
| Fair choice + logging | ctx.selection.draw (domain) | reuse — never pick in the game |
| Resource cleanup | engine-kit createScope | reuse; GSAP context reverted in scope.add |
| Confetti | engine-kit createParticlePool + particleCap(tier) | reuse |
| Timing tokens | engine-kit DURATION | reuse |

## Budgets
- Game chunk ≤ 45 KB gzip incl. GSAP core (~25 KB). No assets. ≤ 3 flashes/s (rim lights 2 Hz).

## License check (SEC-25, SECURITY-PRIVACY §3 "check by hand")
- 2026-11-05: gsap 3.15.0 — GSAP Standard "no charge" license (https://gsap.com/standard-license), accepted by ADR-0002. Free for commercial use; forbids building a competing no-code animation tool, which ChapyVoca is not. Exact pin, integrity hash in lockfile, zero transitive dependencies. No license-checker allowlist exists in the repo yet; when one lands, add gsap as a named exception.
