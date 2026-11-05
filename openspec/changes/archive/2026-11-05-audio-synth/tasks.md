## Files
- 05-source/frontend/engine-kit/src/audio/{synth.ts,synth-audio.ts}, src/index.ts, test/synth-audio.test.ts
- 05-source/frontend/app-classroom/src/host/context-factory.ts, src/routes/classroom/use-game.ts
- 05-source/frontend/games/magic-wheel/src/{game.ts,scene/choreo.ts}, games/radar-spotlight/src/{game.ts,scene/choreo.ts}
- 06-testing/20-e2e/classroom.e2e.devices.test.ts

## Phase log
- [x] plan · 2026-11-05 · synthesized cues now (MOTION-MEDIA §6) / wait for ffmpeg pipeline
- [x] design · 2026-11-05 · createSynthAudio + cue recipes + host session ownership
- [x] test · 2026-11-05 · unit (quiet = no context, tick throttle, 12-voice cap, dispose closes) + e2e (real Chromium AudioContext: sounds when on, none in quiet mode)
- [x] build · 2026-11-05 · as proposal
- [x] verify · 2026-11-05 · pnpm check 287/287, test:devices 69/69
- [x] review · 2026-11-05 · self-review: one context per session, disposed on stop; no sound without a visual (flapper, glow, card, chime + score pop); gentle incorrect only
- [x] ship · 2026-11-05 · archived
