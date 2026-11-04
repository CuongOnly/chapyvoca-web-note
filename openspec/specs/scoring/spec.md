# scoring Specification

## Purpose
Award points without public negatives or shaming, and derive every total from the append-only event log.
Source: 01-design/30-pedagogy/GAME-DESIGN-RULES.md §1 and §5, 05-source/shared/contracts `ScoreSink`.

## Requirements

### Requirement: Positive-only points
The ScoreSink SHALL reject any award with `points < 0`.

#### Scenario: Negative award is rejected
- **WHEN** a game calls `ctx.scores.award({ points: -1, ... })`
- **THEN** the host SHALL reject the call, append no `points.awarded` event, and emit a recoverable `game.error`

#### Scenario: Incorrect answer awards nothing and shows no penalty
- **WHEN** a primary answer is judged `incorrect`
- **THEN** no points SHALL be removed from any student or team
- **AND** the Stage SHALL show encouraging copy (e.g. "Gần rồi! Cùng xem lại nhé"), never "Sai!"

### Requirement: Rebound and assist are rewarded
The ScoreSink SHALL accept awards with role `assist` or `rebound` for a student other than the primary.

#### Scenario: Helper earns points after a miss
- **WHEN** the primary misses and a rebound student answers correctly
- **THEN** one `points.awarded` event with role `rebound` SHALL be appended for the helper's team

### Requirement: Totals are derived views
Team and student totals SHALL be computed from `points.awarded` events, never stored as mutable counters.

#### Scenario: Undo removes an award by appending
- **WHEN** a teacher undoes the last award
- **THEN** an `override.applied` event SHALL be appended and the derived total SHALL drop back
- **AND** the original `points.awarded` event SHALL remain in the log

### Requirement: No individual leaderboard for young grades
For grade bands `g1-2` and `g3-5`, the Stage SHALL show team totals only.

#### Scenario: Grade 2 class sees team board
- **WHEN** the theme grade band is `g1-2`
- **THEN** the Stage SHALL render team totals and SHALL NOT render a ranked list of individual students
