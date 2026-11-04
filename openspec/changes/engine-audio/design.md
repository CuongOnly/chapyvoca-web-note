## Approach
See 01-design/20-ui-ux/AUDIO.md §1–§4. One AudioContext owned by `AudioManager`; buses sfx/music/voice/video → duck → master → limiter.
SFX: one decoded sprite. Music/voice: streamed `<audio>` via `MediaElementSource`. Video: the lesson `<video>` element is
attached to the video bus; its play/pause/ended events drive ducking. Every cue emits an event for a visual equivalent.

## Rejected approaches
- Howler.js: no buses/ducking; 2.2.4 is from 2023.
- ZzFX at runtime: creates its own AudioContext on import; render to WAV at author time instead.
- Decoding music into AudioBuffers: ~23 MB RAM per stereo minute.
- audiosprite (npm): unmaintained since 2020.
- Reading `AudioParam.value` on idle nodes in tests: Chrome reports it lazily (LESSONS.md); keep a source playing.

## Budgets
engine-kit audio ≈ 2 KB gzip. Media per lesson ≤ 8 MB (01-design/20-ui-ux/AUDIO.md §6).
