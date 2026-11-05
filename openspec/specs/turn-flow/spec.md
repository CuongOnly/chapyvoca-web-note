# turn-flow Specification

## Purpose
One turn per call: an XState machine in domain with defaults and timeouts, judged from the stage or the presenter remote, positive-only team points shown on the stage and saved locally.

## Requirements


### Requirement: Lesson never blocks on the teacher
Every waiting state SHALL have a default and a timeout so the lesson continues without input (UX-02).

#### Scenario: Teacher does not judge
- **WHEN** 10 seconds pass after an answer with no input
- **THEN** the turn SHALL record `participated` and move on

### Requirement: Judge with the presenter remote
While a turn waits for judgement, Next SHALL mean correct and Back SHALL mean participated; the keys SHALL NOT reach the game during that time.

#### Scenario: Next after the name is shown
- **WHEN** the wheel has shown a student and the teacher presses PageDown
- **THEN** the student's team SHALL gain the correct-answer points and the wheel SHALL NOT spin again

### Requirement: Scoring is positive-only and logged
Every judgement SHALL append `answer.judged` and `points.awarded` with points ≥ 0; a new draw during judging SHALL close the previous turn as participated.

#### Scenario: Two quick draws
- **WHEN** a second student is drawn before the first is judged
- **THEN** the first turn SHALL be recorded as participated and the second SHALL start

### Requirement: Team scores are visible on the stage
Team totals SHALL be shown inside the presentation area and update right after each judgement; events SHALL be saved to IndexedDB.

#### Scenario: Correct answer
- **WHEN** a turn is judged correct
- **THEN** the team chip SHALL show the new total and the events SHALL be in the local event store
