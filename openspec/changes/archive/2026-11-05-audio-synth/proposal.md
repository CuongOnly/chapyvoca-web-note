## Why
Owner (2026-11-05): games need sound. The full media pipeline (engine-audio: Opus/AAC via ffmpeg, sprites, music, voice) is blocked until ffmpeg is installed; MOTION-MEDIA §6 allows short cues synthesized with Web Audio (no files).

## What Changes
- engine-kit: `createSynthAudio` — one AudioContext created lazily on the first cue after a teacher gesture, master gain + soft limiter, ≤ 12 voices, tick throttling, quiet/mute always win, dispose closes the context.
- Cue recipes (tick, whoosh, drumroll, correct, gentle "incorrect", celebrate, ui-tap) — no punishing sounds (UX-06).
- Host gives each game session one synth AudioPort (silent while quiet mode is on); correct awards chime.
- Wheel: whoosh on spin, tick per slice (same throttle as the pointer kick), celebrate on reveal. Spotlight: whoosh per hop, tick on lock, celebrate.

## Out of scope
Music, narration, recorded SFX sprites (engine-audio, needs ffmpeg).

## Impact
engine-kit (2 files), host context-factory + use-game, both games. Standards: ADR-0007 (one AudioContext, games use ctx.audio only), rule 13 (visual equivalent for every cue; quiet wins), AUDIO.md §2.
