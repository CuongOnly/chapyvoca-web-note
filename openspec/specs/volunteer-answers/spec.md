# volunteer-answers Specification

## Purpose
Volunteers answer with one tap: least-called students appear as tiles, a tile plus Next judges the answer at once, and an optional 30-second recap shows team points, positive contribution tags and who to call next time.

## Requirements

### Requirement: At most one action per answer
Recording a volunteer's answer SHALL need at most one teacher action during the lesson (UX-01).

#### Scenario: Volunteer answers correctly
- **WHEN** the teacher taps a volunteer tile and presses Next on the clicker
- **THEN** one hand.raised and one answer.judged(correct) event SHALL be logged and no other input requested
