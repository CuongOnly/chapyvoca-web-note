# Spec Delta

## ADDED Requirements

### Requirement: Clicking does not push the layout around
Pressing a button SHALL NOT move the button itself, and SHALL NOT collapse the page while new content loads; loading and empty states SHALL keep a minimum height.

#### Scenario: Learner changes HSK level
- **WHEN** the learner presses another HSK level chip
- **THEN** the page keeps its height while loading and the footer does not jump up

#### Scenario: Learner presses the mic on a sentence
- **WHEN** the learner presses 🎤 on a sentence
- **THEN** the practice box opens below the sentence and the mic button stays where it was

### Requirement: Locked packs are served by the built server
The server SHALL find the Chinese packs folder whether it runs from source or from its build output.

#### Scenario: Learner opens HSK 3 on a locally started server
- **WHEN** `pnpm server:start` runs the built server and a learner opens HSK 3
- **THEN** the pack (full or preview) is returned instead of 404
