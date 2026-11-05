## Game sheet
- id/title: radar-spotlight / Đèn pha · goal: call on any student of the whole class fairly with suspense.
- grades: all; players 1–100; requiresKinds []; suspense full; low tier: no confetti, no idle drift.
- Turn: press "Bật đèn!" (or Space/Enter/PageDown/→) → draw (logged) → light hops over 4–7 other cards, each hop slower → overshoot onto the chosen card → card lifts + wobbles, others dim → name card + confetti.
- Reduced/quiet: chosen card highlighted instantly, others dim without animation.

## Interfaces
- logic/path.ts: sweepPath(count, chosen, rng, hops) → readonly number[] (card indexes, last = chosen, chosen never earlier, no repeats in a row); hopDurations(hops, total) → increasing seconds summing to total.
- scene/grid-view.ts (DOM only), scene/choreo.ts (GSAP), game.ts (lifecycle), engine-kit fx/confetti (moved from wheel).

## Reuse
ctx.selection (domain), createScope, particle pool + confetti (engine-kit), wheel patterns (decide first, keep()/then, single reusable tweens).

## Budget
Game chunk ≤ 45 KB gzip (GSAP shared chunk with the wheel when both load).
