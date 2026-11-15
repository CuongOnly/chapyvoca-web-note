## ADDED Requirements

### Requirement: Vocabulary examples are pre-split per word
The system SHALL ship, for every vocabulary detail chunk, an examples pack whose rows are `[wordId, zh, pinyin, vi, hit, tag]` produced by the same example parser the app uses, where `hit` is the first index of the word inside the example or -1, and SHALL look examples up by word id without parsing text at run time.

#### Scenario: Examples of a word load from the examples pack
- **WHEN** a review card or the home board needs a vocabulary word's example
- **THEN** it SHALL come from `vocab-<deck>-<level>-e<part>.json` in the original order, each with Chinese, pinyin, Vietnamese and its [Ghép]/[Tách] tag

#### Scenario: Target word is located inside the example
- **WHEN** an example contains the target word
- **THEN** `hit` SHALL equal the index of its first occurrence, otherwise -1

#### Scenario: Packs stay in sync with the detail packs
- **WHEN** the repo gate runs
- **THEN** every examples pack SHALL equal what the parser produces from its detail pack, pass Zod, and match its manifest sha256
