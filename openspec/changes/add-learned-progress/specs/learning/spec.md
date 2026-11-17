## ADDED Requirements

### Requirement: A right answer anywhere counts as learned
The system SHALL count an item as learned once the learner answers it correctly in any activity (flashcards, games, translation practice, speaking), SHALL keep it learned after a later wrong answer while marking it for review, and SHALL never subtract points.

#### Scenario: Learned in a game
- **WHEN** the learner answers a word correctly in an arcade game
- **THEN** that word SHALL appear under "Learned" in its learning corner and the corner progress SHALL increase

### Requirement: Progress is shown with a percentage everywhere
The system SHALL show learned/total with a percentage for every learning corner and for each HSK level inside a corner, and SHALL let the learner filter items by not learned, learned and to review.

#### Scenario: Not learned filter
- **WHEN** the learner picks "Not learned"
- **THEN** only items never answered correctly SHALL be listed
