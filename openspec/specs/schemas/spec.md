# schemas Specification

## Purpose
One validated shape per boundary input (questions, roster rows, class events): hostile input is rejected with error.validation and never reaches storage or games.

## Requirements

### Requirement: Inputs are parsed at every boundary
Every external input SHALL be parsed by a shared Zod schema before use.

#### Scenario: Roster row with an unknown key
- **WHEN** a roster row contains the key `__proto__`
- **THEN** parsing SHALL fail with error key `error.validation` and nothing SHALL be stored

### Requirement: Question data is internally consistent
A question SHALL be rejected when its parts contradict each other.

#### Scenario: MCQ answer that is not an option
- **WHEN** an MCQ lists `correctOptionIds` containing an id that is not one of its options
- **THEN** parsing SHALL fail with the issue path `correctOptionIds`

#### Scenario: Ordering that is not a permutation
- **WHEN** an ordering question's `correctOrder` repeats or omits an item id
- **THEN** parsing SHALL fail with the issue path `correctOrder`

### Requirement: Events are positive-only and well formed
Event envelopes SHALL carry deviceId, seq, hlc and sessionId, and `points.awarded` SHALL never carry negative points (rule 6).

#### Scenario: Negative points
- **WHEN** a `points.awarded` event has `points: -5`
- **THEN** parsing SHALL fail and the event SHALL not be stored
