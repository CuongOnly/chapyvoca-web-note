# zh-learner-league Specification

## Purpose
Umbrella for the learner programme (owner 2026-11-08): HSK topic groups, Google learner accounts and the public leaderboard; details live in hsk-topic-groups, google-sign-in and learner-league.

## Requirements

### Requirement: HSK topic groups
Each HSK level SHALL present its sentences in a small set of topic groups mapped from the source topics, with progress per group and a short HSK 3.0 note per level.

#### Scenario: Open a level
- **WHEN** the learner opens HSK 3 sentences
- **THEN** topic group cards show the number of sentences and progress, and opening one lists only that group's sentences

### Requirement: Google-only sign-in with onboarding
Every account SHALL be created through Google. A password MAY be added later only to a Google-linked account. Admins keep password + TOTP and link Google. After the first sign-in the user SHALL complete a short profile: display name, current HSK level, and who they are. The interactive board SHALL open on the chosen level. The login email SHALL never be shown to other users or written to logs.

#### Scenario: First Google sign-in
- **WHEN** someone signs in with Google for the first time
- **THEN** the onboarding form is pre-filled with their Google name, and after saving it the home board shows content of the chosen HSK level

### Requirement: Positive-only public leaderboard
Finishing a section SHALL add to the learner's public standings, filterable by HSK level and by learner group. The board SHALL show the top 10 and the viewer's own rank, never a bottom list, and a learner MAY hide their name.

#### Scenario: Hidden name
- **WHEN** a learner turns on "hide my name"
- **THEN** other learners see them as an anonymous learner while their points still count
