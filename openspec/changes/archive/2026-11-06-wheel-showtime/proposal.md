## Why
The owner felt the magic wheel had too little animation and no suspense before a name is chosen (2026-11-06): "không có cảnh đèn quét hồi hộp trước khi chọn".

## What Changes
- **Suspense prelude** in the GSAP choreography: it runs after the draw has been decided and logged, and before the spin.
  - The stage dims.
  - Two spotlight beams sweep across each other once, there and back.
  - A drumroll cue plays and the disc trembles.
  - The beams converge on the wheel, then the spin starts.
  - Length by grade band: preschool and g1-2 1.8 s, g3-9 1.4 s, g10-11 1.0 s. It is skipped for "calm" intensity and on the low quality tier.
- **Reveal:** the lights fade out, the winning slice stays bright and the other slices step back to half opacity. The winner is also marked by its outline and the name card, never by colour alone.
- **Unchanged:** reduced motion and quiet mode still show the result at once, with no prelude.
- **Containment:** the game root gets `isolation: isolate`, so the game's own z-indexes never cover page overlays.

## Impact
- Rules: 1 (decide first), 8 (no flashing: beams sweep, opacity ramps), PERFORMANCE §4 (transform/opacity only).
