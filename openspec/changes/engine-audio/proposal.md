## Why
Games need sound effects, music, narration and lesson video to work together without clashing, stay quiet on demand,
and stay light on weak classroom boards. Howler (current stack) has no buses or ducking and is barely maintained (ADR-0007).

## What Changes
- `05-source/frontend/engine-kit/src/audio/audio-manager.ts`: host mixer on Web Audio (draft in `draft/`, 16 Chromium checks green).
- `00-bootstrap/30-tools/media/`: author-time ZzFX → WAV, ffmpeg build (loudness, sprite, Opus+AAC, AV1+H.264+poster), budget check.
- Stack: remove Howler; add `zzfx` (devDependency, author-time only).
- CI: `pnpm media:check` when `05-source/frontend/media-src/` exists. Git LFS for `05-source/frontend/media-src/`.

## Out of scope
Recording UI, in-app video editing, speech recognition, any change to `05-source/shared/contracts` (`AudioPort` stays as is).

## Impact
- Packages: engine-kit (new audio module), 05-source/frontend/app-classroom (wires unlock, visibility, quiet/mute, visual cue events).
- Budgets: engine-kit +~2 KB gzip; media budgets in 01-design/20-ui-ux/AUDIO.md §6.
