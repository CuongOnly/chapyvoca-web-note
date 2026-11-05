## Why
The first game proves the whole loop on the classroom page: decide first (selection.draw, logged), animate after, leak-free destroy, low tier and reduced motion. Teachers asked for a beautiful, cartoon-quality call-on-a-student moment.

## Options
1. **SVG wheel + one GSAP timeline (chosen).** Anticipation (wind-up + squash), long ease-out spin, settle overshoot that stays inside the decided slice, pointer flapper kicks on every slice boundary, name card pop with overshoot, confetti from engine-kit particles (high/medium only). GSAP is in the fixed stack (ADR-0002); MOTION-MEDIA §1 rung 2 = multi-step choreography.
2. WAAPI only (`presets.spinTo`): lowest rung, but no per-frame pointer kicks / chained overshoot without hand-rolled sequencing.
3. Canvas wheel: crisp at 4K only with extra work; text shaping for Vietnamese diacritics is harder than SVG text.

## What Changes
- `games/magic-wheel`: manifest, plugin, pure wheel math (+ property tests), SVG view, GSAP choreography, i18n vi/en.
- Host registry lists the wheel; `GameEntry.load` also returns the game messages, merged into the game localizer.
- gsap 3.15.0 pinned (versions.json).

## Out of scope
Questions after the pick and points (turn-flow), sounds (engine-audio), name reel for > 12 students (wheel shows the chosen student + 11 others; outcome still decided over the whole class).

## Impact
games/magic-wheel, app-classroom host registry + use-game. Standards: rule 1, 4, 8, 11, 13; PERFORMANCE §4/§8; MOTION-MEDIA §1–§2, §7.
