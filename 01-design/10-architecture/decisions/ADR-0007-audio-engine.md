# ADR-0007 — Audio engine: own Web Audio mixer, author-time ZzFX, ffmpeg pipeline (replaces Howler)

Status: Accepted (2026-11-04, final blueprint review) · Date: 2026-11-03 · Amends: stack line "Howler (audio)" (ADR-0001/AGENTS) · Change: `openspec/changes/engine-audio`

## Context
Classroom needs sound effects, background music, narration and lesson video together, smooth on weak boards, with
quiet/mute, ducking (music softer under voice/video), grade-specific mixes, and visual equivalents for every cue.
Candidates were cloned and read on 2026-11-03.

## Decision
| Need | Choice | Why |
|---|---|---|
| Runtime mixer | **Own `AudioManager` on Web Audio** (~2 KB gzip) in `05-source/frontend/engine-kit` | Buses + ducking + limiter + quiet/mute are ~200 lines; no library does exactly this |
| Sound effects | **ZzFX** (MIT, v1.4.0, active) rendered to WAV **at author time** (`00-bootstrap/30-tools/media/zzfx-to-wav.mjs`) | Thousands of playful sounds from a parameter array; nothing shipped to the browser; same loudness pipeline as recorded SFX |
| Encoding | **ffmpeg** via `00-bootstrap/30-tools/media/build-media.mjs` | Loudness normalisation (EBU R128), sprite with cue offsets, Opus + AAC, AV1 + H.264 + poster, budget check |
| Music/voice playback | `<audio>` streamed through `MediaElementSource` | Avoids decoding minutes of audio into RAM |

## Candidates
| Repo | License · last activity | Verdict |
|---|---|---|
| goldfire/howler.js | MIT · last npm release 2.2.4 (2023-09) | **Drop.** ~8 KB gzip, no buses/ducking, slow maintenance. |
| KilledByAPixel/ZzFX | MIT · 2026-11-02 | **Adopt at author time.** Module creates an AudioContext on import, so not used at runtime. |
| tonistiigi/audiosprite | MIT · 2020-01 | Reject: unmaintained; `build-media.mjs` does the same with ffmpeg. |
| Vanilagy/mediabunny | MPL-2.0 · 2026-11-02 | Not now. Browser-side media toolkit; revisit if teachers record clips in the app. |
| Tone.js | MIT | Reject: large, built for music production, not classroom cues. |

## Consequences
+ One AudioContext for the whole app; predictable levels; music never fights narration.
+ Audio code ~6 KB smaller than with Howler; SFX cost zero bytes of synth code.
− We own ~200 lines of audio code: covered by the 16-check Chromium test (`draft/test-audio.chromium.mjs`).
− Safari/iOS: Opus support varies by version, so every file also ships as AAC; `pick()` chooses per browser.
− Chrome reports `AudioParam.value` lazily for idle nodes; tests must keep a node active when reading gains (LESSONS.md).
