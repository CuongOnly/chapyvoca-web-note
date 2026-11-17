## ADDED Requirements

### Requirement: Spin to pick, then ask
The system SHALL, when the lesson flow is "pick-first" and questions remain, show the next question full screen with tappable answers as soon as a game has picked a student, and SHALL keep the previous "ask first, call after" order available as an option.

#### Scenario: A student is picked
- **WHEN** the wheel or spotlight picks a student in pick-first mode
- **THEN** the next question SHALL appear full screen with its answers as buttons

### Requirement: Tapping an answer judges it positively
The system SHALL judge a tapped multiple-choice or true/false answer automatically, award correct points and celebrate with confetti when right, award participation points and show the right answer when wrong, never subtract points, and ignore a second tap in the same turn.

#### Scenario: Wrong answer
- **WHEN** the picked student taps a wrong answer
- **THEN** the student SHALL still receive participation points and the correct answer SHALL be shown

### Requirement: Confetti can be turned off
The system SHALL fire confetti on a correct answer only while the confetti option is on, quiet mode is off and motion is allowed.

#### Scenario: Quiet mode
- **WHEN** quiet mode is on
- **THEN** no confetti SHALL fire on a correct answer
