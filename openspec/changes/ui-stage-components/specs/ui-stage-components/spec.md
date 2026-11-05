## ADDED Requirements

### Requirement: Meaning is never colour-only
Every stage component that shows a state (correct, recent, due, selected) SHALL show it with a shape or label in addition to colour.

#### Scenario: Answer marked correct
- **WHEN** an AnswerOption is marked correct
- **THEN** it SHALL show the ✓ shape and a text label as well as the success colour
