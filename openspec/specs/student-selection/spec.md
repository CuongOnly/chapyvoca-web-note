# student-selection Specification

## Purpose
Decide which present student answers next, fairly and auditably, before any animation runs.
Source: 01-design/30-pedagogy/GAME-DESIGN-RULES.md §4, 05-source/shared/contracts `SelectionService`.

## Requirements

### Requirement: Only present students are drawn
The SelectionService SHALL return only students marked present in the current session.

#### Scenario: Absent student is never selected
- **WHEN** a draw runs 10,000 times with seeded Rng on a class where student S is absent
- **THEN** S SHALL never appear in any DrawResult

#### Scenario: Excluded student is skipped
- **WHEN** `draw({ exclude: [A] })` is called during a rebound
- **THEN** the result SHALL NOT contain A

### Requirement: Decide first, animate after
The SelectionService SHALL compute the result synchronously, append exactly one `draw.made` event carrying the probability, and only then return it to the renderer.

#### Scenario: Event logged before the renderer receives the result
- **WHEN** a game calls `ctx.selection.draw()`
- **THEN** the event log SHALL already contain one `draw.made` event with `studentId`, `mode` and `probability`
- **AND** no renderer code path SHALL be able to change the selected student

### Requirement: Selection modes
The SelectionService SHALL support `uniform` (default), `cycle` and `balanced` modes.

#### Scenario: Uniform probabilities sum to one
- **WHEN** mode is `uniform` and n students are present
- **THEN** each probability SHALL equal 1/n and the probabilities SHALL sum to 1 within 1e-9

#### Scenario: Cycle calls everyone once per round
- **WHEN** mode is `cycle` and n draws are made from a fresh bag
- **THEN** each present student SHALL be selected exactly once
- **AND** the last student of a round SHALL NOT be first in the next round

#### Scenario: Balanced cool-down keeps a small chance
- **WHEN** mode is `balanced` with α=1, β=0.05, K=3, w_min=0.1 and student A was drawn in the previous turn
- **THEN** A's weight SHALL be multiplied by β and remain greater than 0

### Requirement: Deterministic under a seed
Given the same seed, roster and history, the SelectionService SHALL produce the same sequence of results.

#### Scenario: Replay from event log
- **WHEN** a session is replayed with the recorded seed
- **THEN** every `draw.made` event SHALL match the original sequence
