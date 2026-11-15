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

### Requirement: Dictionary gap list for admins
The system SHALL build, from every shipped sentence and vocabulary example, a list of words (grouped by the authored pinyin) and characters that the lookup dictionary lacks or that lack a meaning, pinyin, Hán Việt or word type, with contextual pinyin and Hán Việt prefilled, frequency and one example, and SHALL show it to platform admins with filters by missing field; saving an entry SHALL use the existing admin word action.

#### Scenario: A gap word is prefilled
- **WHEN** a sentence "我每天练习听力。" with pinyin "Wǒ měitiān liànxí tīnglì." contains 练习 and the dictionary has no 练习
- **THEN** the gap list SHALL contain 练习 with pinyin "liànxí", the Hán Việt derived from known words, an empty meaning, and that sentence as its example

#### Scenario: Saved words leave the list
- **WHEN** an admin saves a gap word with a meaning
- **THEN** the word SHALL no longer be listed as missing a meaning

### Requirement: Dictionary Excel export and import
The system SHALL let platform admins export dictionary rows (saved words or the filtered missing-word list) to .xlsx with the columns zh, pinyin, meaning, word_type, han_viet, and import such a file with a preview that marks each row new, changed, unchanged or rejected with a reason, then apply the accepted rows in one transaction; files that are too large, zip bombs, not .xlsx, contain formulas or have another layout SHALL be refused as a whole.

#### Scenario: Round trip
- **WHEN** an admin exports words, fills the meaning of two rows and imports the file
- **THEN** the preview SHALL show those two rows as new or changed and applying SHALL save them, after which learners' lookup SHALL show them

#### Scenario: Bad rows are rejected, not saved
- **WHEN** an imported row has non-Chinese text in zh or an empty meaning
- **THEN** that row SHALL be rejected with a reason and SHALL NOT be written

### Requirement: Unchanged word lists are not downloaded again
The system SHALL tag the public admin word list with a content version and SHALL answer a request carrying the current version with 304 and no body.

#### Scenario: Learner reloads without admin edits
- **WHEN** a browser requests the word list with the ETag it received earlier and no admin edit happened since
- **THEN** the server SHALL reply 304 Not Modified with an empty body
