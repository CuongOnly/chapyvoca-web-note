## ADDED Requirements

### Requirement: Practice moves from easy to hard within a level
The system SHALL present practice sentences of a level in increasing difficulty (fewer Chinese characters first, then fewer characters above the level), SHALL continue from where the learner stopped without repeating finished sentences, and SHALL let platform admins set the session size, the order and the maximum sentence length.

#### Scenario: Second session continues
- **WHEN** a learner finishes the first 10 HSK 2 sentences and starts again
- **THEN** the next session SHALL start with the 11th easiest sentence

#### Scenario: Broken data is not served
- **WHEN** an example sentence lacks pinyin or meaning, or does not contain its target word
- **THEN** it SHALL NOT appear in practice
