## ADDED Requirements

### Requirement: Chapy reacts to taps and rests when idle
The system SHALL show the Chapy mascot moving around the page edges, SHALL react to consecutive taps with talk, annoyed, crying and resting poses, SHALL return to its nest to rest after 60 seconds without interaction, and SHALL stay still when reduced motion or quiet mode is on.

#### Scenario: Fourth tap
- **WHEN** a visitor taps Chapy four times in a row
- **THEN** Chapy SHALL show talk, then annoyed, then crying, then rest

### Requirement: Finishing an HSK level is celebrated
The system SHALL play side-cannon confetti for about three seconds when every word of an HSK level is mastered, and a small burst when a game ends, except under reduced motion or quiet mode.

#### Scenario: Level mastered
- **WHEN** the last word of HSK 1 becomes mastered
- **THEN** side-cannon confetti SHALL play once with a congratulation message
