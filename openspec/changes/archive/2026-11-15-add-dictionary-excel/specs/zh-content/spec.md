## ADDED Requirements

### Requirement: Dictionary Excel export and import
The system SHALL let platform admins export dictionary rows (saved words or the filtered missing-word list) to .xlsx with the columns zh, pinyin, meaning, word_type, han_viet, and import such a file with a preview that marks each row new, changed, unchanged or rejected with a reason, then apply the accepted rows in one transaction; files that are too large, zip bombs, not .xlsx, contain formulas or have another layout SHALL be refused as a whole.

#### Scenario: Round trip
- **WHEN** an admin exports words, fills the meaning of two rows and imports the file
- **THEN** the preview SHALL show those two rows as new or changed and applying SHALL save them, after which learners' lookup SHALL show them

#### Scenario: Bad rows are rejected, not saved
- **WHEN** an imported row has non-Chinese text in zh or an empty meaning
- **THEN** that row SHALL be rejected with a reason and SHALL NOT be written
