## ADDED Requirements

### Requirement: Every career includes authored A/B workplace dialogue
Every one of the 12 shipped careers SHALL contain at least one lesson with an authored A/B workplace dialogue (at least 6 turns, each with speaker A/B, Chinese text, tone-marked Pinyin, and Vietnamese meaning) validated by `careerDocSchema`.

#### Scenario: Learner opens any of the 12 careers
- **WHEN** the repo gate checks all 12 career packs on disk
- **THEN** every career SHALL pass `careerDocSchema` and have at least one lesson with `dialogue.length >= 6`
