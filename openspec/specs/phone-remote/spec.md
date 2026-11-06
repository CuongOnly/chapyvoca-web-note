# phone-remote Specification

## Purpose
The teacher's own phone controls the classroom screen while walking around the class (judge, call volunteers, next turn, quiet mode) through a short-lived server relay that the teacher approves on the classroom screen.

## Requirements

### Requirement: Pair a phone with the classroom screen
The classroom screen SHALL show a 6-digit code. A phone that enters the code SHALL be able to control the lesson only after the teacher presses "Allow" on the classroom screen. Each class SHALL have at most one approved phone.

#### Scenario: Approve a phone
- **WHEN** the teacher turns on the phone remote, enters the code on a phone and presses "Allow"
- **THEN** the phone shows the controls, and its Next starts a turn on the projector

#### Scenario: Wrong or expired code
- **WHEN** a phone enters a code that does not exist or has expired
- **THEN** the phone sees "Mã không đúng hoặc đã hết hạn" and the server answers 404 without revealing whether the room exists

### Requirement: Judge and call from the phone
The phone SHALL send only commands (next, back, correct, thanks, volunteer, quiet), and the classroom screen SHALL send only state. Scoring stays positive-only (+10 correct, +2 thanks).

#### Scenario: Correct from the phone
- **WHEN** the projector is judging and the teacher taps ✓ on the phone
- **THEN** the student's team gains 10 points on the projector scoreboard

### Requirement: Works on every supported phone
The remote SHALL pass the device matrix: 320–440 px phones, foldables, landscape, 200% text, iOS Safari, Chrome, Samsung Internet, Zalo webview.

#### Scenario: Small phone with large text
- **WHEN** the remote opens at 320×568 with text scaled to 200%
- **THEN** no horizontal scroll, primary buttons ≥ 56 px and all labels readable without truncation
