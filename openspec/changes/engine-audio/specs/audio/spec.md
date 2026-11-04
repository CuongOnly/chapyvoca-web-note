## ADDED Requirements

### Requirement: One audio engine for the whole app
The host SHALL create exactly one AudioContext through `AudioManager`; games SHALL only use `ctx.audio` (`AudioPort`).

#### Scenario: Unlock from the start button
- **WHEN** the teacher clicks "Bắt đầu tiết học"
- **THEN** `AudioManager.unlock()` SHALL run inside that click and the context state SHALL become `running`

#### Scenario: Unknown cue does not break a game
- **WHEN** a game plays a cue that is not in the sprite
- **THEN** nothing SHALL play and no error SHALL be thrown

### Requirement: Music steps aside for voice and video
Music SHALL duck by the profile's `duckDb` while narration or a lesson video plays, and SHALL return when it stops.

#### Scenario: Lesson video plays
- **WHEN** an attached `<video>` starts playing
- **THEN** the music duck gain SHALL reach 10^(duckDb/20) within 300 ms
- **AND** after the video pauses or ends it SHALL return above 0.95 within 1.5 s

### Requirement: Teacher controls always win
Quiet mode SHALL set music to 0 and sound effects to half; mute SHALL set every bus to 0. Both SHALL apply to sounds started later.

#### Scenario: Quiet mode switched while nothing plays
- **WHEN** quiet mode is enabled while no sound is playing and a cue plays afterwards
- **THEN** the cue SHALL play at half the profile's sfx level

### Requirement: Grade-appropriate intensity
For `preschool` and `g1-2`, the `silence-drop` cue SHALL NOT cut the music.

#### Scenario: Silence drop in grade 2
- **WHEN** a game plays `silence-drop` with the `g1-2` profile
- **THEN** the music level SHALL stay unchanged

### Requirement: Every sound has a visual equivalent
Each played cue SHALL emit a `cue` event that the host renders as a visual signal on the Stage.

#### Scenario: Correct answer cue
- **WHEN** a game plays `correct`
- **THEN** one `{type:"cue", cue:"correct"}` event SHALL be emitted

### Requirement: Nothing plays in the background and cleanup is complete
The engine SHALL suspend when the page is hidden, resume when visible, and `destroy()` SHALL close the context and be idempotent.

#### Scenario: Teacher switches tab
- **WHEN** the page becomes hidden
- **THEN** the context SHALL be `suspended` and music paused until the page is visible again

### Requirement: Media stays within budget
`pnpm media:check` SHALL fail when the SFX sprite exceeds 150 KB, music exceeds 560 KB/min, voice exceeds 300 KB/min,
AV1 video exceeds 40 KB/s or 60 s, or a lesson pack exceeds 8 MB.

#### Scenario: Oversized video
- **WHEN** a video encodes to more than 40 KB/s in AV1
- **THEN** the check SHALL exit non-zero and name the file
