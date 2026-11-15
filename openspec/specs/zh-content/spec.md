# zh-content Specification

## Purpose
Chinese learning content (vocabulary decks, sentences, grammar, readings) ported from SyncLearn ships as validated static packs that the public learning zone loads on demand and keeps offline.

## Requirements

### Requirement: Chinese content packs are validated data
The app SHALL load Chinese learning content only from same-origin packs, validated with Zod and size-limited. An invalid, oversized or unreachable pack SHALL yield an error result, never a crash or partial data.

#### Scenario: Hostile pack
- **WHEN** a pack has the wrong shape, a `__proto__` key, more than 4,000,000 characters or broken JSON
- **THEN** the loader returns `invalid` or `too_large`, and nothing from that pack is shown

### Requirement: Packs match the source export
The shipped packs SHALL hold every row of the SyncLearn export (12,567 words, 6,500 sentences, 519 grammar points, 1 reading). Each file's sha256 SHALL match the manifest.

#### Scenario: Rebuild is deterministic
- **WHEN** the builder runs twice on the same export, in any row order
- **THEN** the output files are byte-identical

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
