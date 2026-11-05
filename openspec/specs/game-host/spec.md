# game-host Specification

## Purpose
Host that mounts one game at a time into /lop-hoc: lazy game chunks, one GameContext factory (decisions logged before animation, positive-only scores, StudentPublic only), leak-free mount/destroy that survives fast game switches and settings changes.

## Requirements


### Requirement: Games mount and unmount without leaks
The host SHALL mount a game into the stage area and release everything it used when another game is chosen or the page closes.

#### Scenario: Switch games twenty times
- **WHEN** a game is mounted and destroyed 20 times
- **THEN** the stage area SHALL be empty after each destroy and the game's listeners and timers SHALL return to zero

### Requirement: Decisions are logged before games animate
Every selection and award made through the GameContext SHALL be validated and appended to the event log before the game receives the result.

#### Scenario: Negative award from a game
- **WHEN** a game calls ctx.scores.award with points -1
- **THEN** no points.awarded event SHALL be appended and the host SHALL receive a recoverable game.error

#### Scenario: Game built for another contract
- **WHEN** a plugin declares a different contractVersion
- **THEN** mountGame SHALL return contract_mismatch and SHALL NOT call mount
