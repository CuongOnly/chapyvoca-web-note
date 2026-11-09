# learner-league Specification

## Purpose
Learner XP saved to the account (idempotent, capped), finished topic sections, and a public positive-only leaderboard.

## Requirements

### Requirement: Learner XP is saved to the account
A signed-in learner's XP SHALL be sent to the account in idempotent batches. The server SHALL ignore days outside the allowed window and SHALL cap XP at 3000 per day.

#### Scenario: Resend
- **WHEN** the same XP event is sent twice
- **THEN** it is counted once

### Requirement: Finished sections
Finishing every sentence of a topic group at a level SHALL be recorded once and award a one-time bonus.

#### Scenario: Second report
- **WHEN** the same section is reported again
- **THEN** no extra XP is added

### Requirement: Public positive-only leaderboard
The leaderboard SHALL rank learners with XP in the chosen period (this week or all time), filterable by HSK level and learner group. It SHALL show at most 20 rows and never a bottom list. Hidden names SHALL appear as anonymous. A signed-in learner SHALL see their own rank.

#### Scenario: Hidden name
- **WHEN** a learner has turned on "hide my name"
- **THEN** the board shows them as "Bạn học ẩn danh" and the response carries no name, id or email
