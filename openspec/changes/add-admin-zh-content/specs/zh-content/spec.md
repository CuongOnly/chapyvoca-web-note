## ADDED Requirements

### Requirement: Admins see dictionary gaps with suggested data
The system SHALL list, in the admin console, words and characters that appear in the shipped sentences but have no dictionary entry, ordered by frequency with an example sentence, prefilled with contextual pinyin and Hán Việt, and SHALL save an entry only when an admin confirms it.

#### Scenario: A missing word is completed by an admin
- **WHEN** an admin fills the meaning of a listed gap word and saves it
- **THEN** the word SHALL leave the gap list and the learner lookup SHALL show it on the next load

### Requirement: Admin content edits reach learners
The system SHALL let platform admins add, edit or hide vocabulary and sentences per deck and HSK level, by hand or by Excel import with a preview, and SHALL deliver those edits to the learner app on top of the static packs, cached for offline use.

#### Scenario: An imported sentence appears for learners
- **WHEN** an admin imports a new HSK 2 sentence and applies the preview
- **THEN** learners opening HSK 2 sentences after their next refresh SHALL see it, also offline afterwards
