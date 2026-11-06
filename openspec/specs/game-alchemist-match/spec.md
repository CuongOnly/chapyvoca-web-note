# game-alchemist-match Specification

## Purpose
Alchemist Match: teams match imported pairs (formula ↔ name, word ↔ meaning) by tapping flasks; the board is decided first with the injected Rng, wrong matches cost nothing, and a finished board gives the team on turn +10.

## Requirements

### Requirement: Matching boards come from imported pairs questions
The game SHALL take a `pairs` question from the question bank, decide the right-hand order with the injected Rng before drawing, and never show the original order when there are at least two pairs.

#### Scenario: Teacher imports a pairs file
- **WHEN** a CSV row has type "ghép cặp" and answer "H2O = Nước; NaCl = Muối ăn"
- **THEN** the game SHALL show H2O and NaCl on the left and both names, shuffled, on the right

#### Scenario: No pairs questions
- **WHEN** the bank has no pairs question
- **THEN** the game SHALL explain how to import one instead of showing an empty board

### Requirement: Positive-only team scoring
Matching every pair SHALL award the team on turn exactly once (10 points); a wrong match SHALL only shake the flasks and never remove points.

#### Scenario: Board finished
- **WHEN** the last pair is matched
- **THEN** the team on turn SHALL gain 10 points on the stage scoreboard and the turn SHALL pass to the next team
