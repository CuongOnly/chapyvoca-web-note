# hsk-topic-groups Specification

## Purpose
Topic groups for HSK sentences (8 groups over the source topics) and an HSK 3.0 note under every level picker.

## Requirements

### Requirement: Sentences grouped by topic
Sentence and speaking corners SHALL group each level's sentences into at most 8 topic groups, each showing how many sentences the learner has studied. Every source topic SHALL map to a group by an explicit rule.

#### Scenario: Pick a group
- **WHEN** the learner opens HSK 3 sentences and picks "Đi lại & Du lịch"
- **THEN** only that group's 250 sentences are listed, with its topics as chips

### Requirement: HSK 3.0 note per level
Every HSK level picker SHALL show a collapsed HSK 3.0 note with the band and target words, which opens to the official cumulative figures and what is new in HSK 3.0.

#### Scenario: Open the note
- **WHEN** the learner opens the note for HSK 3
- **THEN** it shows 608 syllables, 900 characters, 2,245 words and 210 grammar points
