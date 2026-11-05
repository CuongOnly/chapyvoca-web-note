## Why
The wheel is for groups ≤ 12 (GAME-DESIGN-RULES §1: 40–50 slices are unreadable). A whole class needs a readable, suspenseful call-on: a spotlight that sweeps over every name and stops on the student decided first. Game #2 of the build order.

## Options
1. **Name grid + one moving light layer (GSAP timeline) (chosen).** Every name readable, only one composited layer moves (transform), cards never repaint during the sweep.
2. Full-screen dark overlay with a moving hole (radial-gradient mask): dramatic, but a 3× stage-size layer or mask repaint every frame on 4K boards.
3. Slot-machine name reel: fine for suspense, but hides the class; less fair-looking.

## What Changes
- games/radar-spotlight: manifest, plugin, pure sweep path (+ property tests), grid view, GSAP choreography (sweep with slowing hops, overshoot settle, chosen card lift + wobble, others dim), i18n vi/en.
- Confetti moves from the wheel to engine-kit fx (second use → shared, one implementation).
- Registry lists the spotlight.

## Out of scope
Seat-map layout editing (grid follows roster order), sounds (engine-audio).

## Impact
games/radar-spotlight (new), games/magic-wheel (import confetti from engine-kit), engine-kit fx, host registry. Standards: rule 1, 4, 8, 11; PERFORMANCE §4.
