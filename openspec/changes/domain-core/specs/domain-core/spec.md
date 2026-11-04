## ADDED Requirements

### Requirement: Deterministic outcomes
Given the same seed, roster and history, the domain SHALL produce the same draws and totals.

#### Scenario: Replay a lesson
- **WHEN** a lesson is replayed from its event log and seed
- **THEN** every draw and every team total SHALL equal the original
