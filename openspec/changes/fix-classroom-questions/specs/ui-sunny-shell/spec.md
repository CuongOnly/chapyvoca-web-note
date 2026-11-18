# Spec Delta

## ADDED Requirements

### Requirement: New questions reach the running game
When a teacher saves, imports or deletes questions while a game is open, the running session SHALL use the updated question bank without the teacher picking the game again.

#### Scenario: Teacher writes a question after picking the wheel
- **WHEN** the wheel is open and the teacher saves a multiple-choice question
- **THEN** "Câu tiếp" appears and shows that question

### Requirement: Saved questions are listed
The question card SHALL list saved questions newest first with kind, prompt and answer, mark the ones just saved as "Mới", and let the teacher delete one after a confirming second click.

#### Scenario: Teacher saves a question
- **WHEN** the teacher saves a question
- **THEN** it appears first in "Câu hỏi đã lưu" with the "Mới" badge
