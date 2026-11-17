# Proposal

## Why

The home learning map and the meadow above the footer use generic mascot images. Replacing them with two different existing Chapy action poses will bring the approved mascot into these illustrations without changing the moving mascot's appearance or behavior.

## What Changes

- Replace the learning-map illustration with Chapy reading and the footer meadow illustration with Chapy eating, using existing local pose assets that retain Chapy's colors when displayed as images.
- Show decorative “Z Z Z Z” only while the bottom mascot is asleep; keep its existing appearance and actions otherwise.
- Keep artwork local, offline-compatible, and respectful of reduced-motion settings.

## Options

- **Chosen — reuse two existing Chapy poses:** use the local reading pose on the learning map and the eating pose in the footer meadow; add a sleep cue to the existing roaming mascot.
- Draw two new bespoke SVG scenes: more flexibility, but duplicates the existing mascot artwork and raises maintenance cost.
- Reuse the same generic Chapy image in both places: cheapest, but keeps the repeated default look the owner wants to replace.

## Capabilities

### New Capabilities

None.

### Modified Capabilities

- `ui-sunny-shell`: the learning map and footer meadow use different Chapy action poses, and the sleeping bottom mascot visibly displays “Z Z Z Z”.

## Impact

- Package: `@classplay/classroom` (home arena and delight mascot).
- Reuse local `/mascot/chapy/pose-study.svg` and `pose-eat.svg`; no dependency, API, or shared contract changes.
- **Out of scope:** changing the roaming mascot's appearance/actions, arena thumbnails, admin settings, or creating new pose artwork.

## Owner review 2026-11-18
The owner found the two pose images ugly; in the built site both were broken (pose SVG fragments lack the island and animation CSS, so the map showed only alt text). Reverted: the map and footer meadow use the original `/brand/chapy-256.webp` again. The × on the roaming Chapy now hides it only until reload (the old 24-hour hide made it look removed); old stored hides are cleared.
