# zh-games-plus Specification

## Purpose
Listening practice in the arcade, games that feed vocabulary memory (SRS), and dictionary parsing off the main thread for the Chinese zone.

## Requirements

### Requirement: Listening game
The arcade SHALL offer "Nghe chọn chữ": each round speaks one word and asks for its character out of 4 distinct options. A right answer SHALL award +5 XP. A wrong answer SHALL show the right character and its pinyin without any penalty. When speech is unavailable or quiet mode is on, the round SHALL show the pinyin instead of sound.

#### Scenario: Ten right answers
- **WHEN** the learner picks the right character in all 10 rounds
- **THEN** the result shows 50 XP and the learner chip shows the XP

### Requirement: Games feed vocabulary memory
Arcade games SHALL draw their words with the SRS review queue (needs review first, words not yet due last). Each answer SHALL be recorded in the learner's vocabulary progress. Game XP SHALL stay positive-only.

#### Scenario: Answers are remembered
- **WHEN** the learner finishes a 10-round listening game
- **THEN** 10 vocabulary progress rows exist in local storage

### Requirement: Lexicon parsed off the main thread
The lookup dictionary SHALL be fetched and validated in a Web Worker when one is available. Without a Worker, or on error or timeout, it SHALL fall back to the main thread with the same size and schema checks.

#### Scenario: Gloss still works
- **WHEN** a sentence page loads the dictionary through the Worker
- **THEN** hovering a word shows its pinyin and meaning
