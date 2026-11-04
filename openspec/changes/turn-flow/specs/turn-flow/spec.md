## ADDED Requirements

### Requirement: Lesson never blocks on the teacher
Every waiting state SHALL have a default and a timeout so the lesson continues without input (UX-02).

#### Scenario: Teacher does not judge
- **WHEN** 10 seconds pass after an answer with no input
- **THEN** the turn SHALL record `participated` and move on
