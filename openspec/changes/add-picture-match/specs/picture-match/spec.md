## ADDED Requirements

### Requirement: Teachers write questions with their own pictures
The system SHALL let a teacher write multiple-choice, true/false and picture–word questions by hand, SHALL store each chosen picture on the device as the original file without re-encoding, and SHALL refuse non-image, empty or oversized files.

#### Scenario: Picture kept at full resolution
- **WHEN** a teacher adds a 1600×1200 PNG to a picture–word question and plays it
- **THEN** the game SHALL show that picture with natural size 1600×1200, scaled to fit without cropping

### Requirement: Picture–word game
The system SHALL let the class drag (or tap) each word under the matching picture, SHALL keep a correct word under its picture with a small confetti burst, SHALL shake a wrong word without removing points, and SHALL award the team on turn when the board is complete.

#### Scenario: Wrong then right
- **WHEN** a word is dropped on the wrong picture and then on the right one
- **THEN** the game SHALL say "try another picture" first and then show the word under the right picture

### Requirement: Confetti follows the teacher option in every game
The system SHALL pass the confetti option to every game, and games SHALL burst confetti only while it is on.

#### Scenario: Confetti off
- **WHEN** the teacher turns confetti off
- **THEN** no game SHALL burst confetti
