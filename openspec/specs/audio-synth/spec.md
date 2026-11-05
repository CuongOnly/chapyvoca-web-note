# audio-synth Specification

## Purpose
Short game sounds synthesized with Web Audio (no files): one host-owned AudioContext per session, bounded voices, quiet mode always silent.

## Requirements


### Requirement: Games make sounds, quiet mode silences them
Games SHALL play cues through ctx.audio; while quiet mode is on no AudioContext SHALL produce sound.

#### Scenario: Spin with and without quiet mode
- **WHEN** the teacher spins the wheel with quiet mode off, then on
- **THEN** cues SHALL be played the first time and none the second time

### Requirement: One context, bounded voices
The host SHALL own one AudioContext per session, cap simultaneous voices at 12, drop ticks closer than 35 ms, and close the context when the session ends.

#### Scenario: Fast spin
- **WHEN** the pointer crosses many slices per frame
- **THEN** at most one tick per 35 ms SHALL be played
