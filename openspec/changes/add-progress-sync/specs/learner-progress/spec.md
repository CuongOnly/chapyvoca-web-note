## ADDED Requirements

### Requirement: Learned words follow the learner account
The system SHALL store each signed-in learner's per-item progress on the account, SHALL merge copies from several devices by keeping the highest review and correct counts and the state of the newest answer, and SHALL never let one learner read another learner's progress.

#### Scenario: New device
- **WHEN** a learner who answered a word correctly on one device signs in on another device
- **THEN** the word SHALL show as learned on the second device

#### Scenario: Older device sends stale state
- **WHEN** a device sends an older answer for an item that has a newer answer on the account
- **THEN** the account SHALL keep the newer state and only raise the counts
