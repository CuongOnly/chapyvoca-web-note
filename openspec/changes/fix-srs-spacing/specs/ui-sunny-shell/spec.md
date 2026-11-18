# Spec Delta

## ADDED Requirements

### Requirement: Spaced repetition only advances on time
A correct answer SHALL move an item up the SRS ladder only when the item is due; earlier correct answers SHALL count as correct without changing the interval.

#### Scenario: A word answered correctly many times in one game
- **WHEN** a learner answers the same new word correctly eight times within a few minutes
- **THEN** the word is "learning" with a 1-day interval, not "memorized"
