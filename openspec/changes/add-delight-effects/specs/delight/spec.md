## ADDED Requirements

### Requirement: Delight effects never slow the site
The system SHALL load the cursor effects, celebrations and the Chapy mascot lazily outside the shell bundle, SHALL disable motion effects under reduced motion or quiet mode, and SHALL stop all animation loops while the tab is hidden.

#### Scenario: Reduced motion
- **WHEN** the visitor prefers reduced motion
- **THEN** no smooth cursor or running mascot SHALL animate, and Chapy SHALL rest still in the nest

### Requirement: Chapy reacts to taps and rests
The system SHALL show a speech bubble on the first tap of Chapy, an angry pose on the second, a crying pose on the third and a resting pose in the nest on the fourth, and SHALL send Chapy to rest after 60 seconds without interaction.

#### Scenario: Idle
- **WHEN** nobody touches Chapy for 60 seconds
- **THEN** Chapy SHALL walk to the nest and rest

### Requirement: Finishing a level is celebrated once
The system SHALL fire side confetti for 3 seconds when every word of an HSK level is remembered, at most once per level per learner.

#### Scenario: Level finished
- **WHEN** the last word of HSK 1 becomes remembered in a review or game
- **THEN** side confetti SHALL play once and SHALL NOT play again for HSK 1
