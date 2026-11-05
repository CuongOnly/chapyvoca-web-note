# lesson-questions Specification

## Purpose
Ask first, call after: saved questions are shown to the whole class, moved aside by the clicker, judged against their real id, then answered and explained on the stage.

## Requirements


### Requirement: Ask first, call after
When saved questions exist, the teacher SHALL be able to show the next question to the whole class before calling a student; showing it SHALL log `question.shown`.

#### Scenario: Next question
- **WHEN** the teacher presses "Next question"
- **THEN** the question SHALL fill the stage and one `question.shown` event SHALL be logged

### Requirement: The clicker moves the question aside
While the question fills the stage, Next on the clicker SHALL move it to a corner chip and SHALL NOT start the game.

#### Scenario: Collapse with the remote
- **WHEN** the question is full and the teacher presses PageDown
- **THEN** the question SHALL be shown as a corner chip and no draw SHALL happen

### Requirement: Judging uses the shown question and reveals the answer
A turn judged while a question is shown SHALL record that question's id, and the answer with its explanation SHALL then be shown.

#### Scenario: Correct answer
- **WHEN** a student is judged correct while question q is shown
- **THEN** `answer.judged` and `points.awarded` SHALL carry q's id and the stage SHALL show q's answer and explanation
