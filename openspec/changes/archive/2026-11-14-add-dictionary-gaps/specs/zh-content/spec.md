## ADDED Requirements

### Requirement: Dictionary gap list for admins
The system SHALL build, from every shipped sentence and vocabulary example, a list of words (grouped by the authored pinyin) and characters that the lookup dictionary lacks or that lack a meaning, pinyin, Hán Việt or word type, with contextual pinyin and Hán Việt prefilled, frequency and one example, and SHALL show it to platform admins with filters by missing field; saving an entry SHALL use the existing admin word action.

#### Scenario: A gap word is prefilled
- **WHEN** a sentence "我每天练习听力。" with pinyin "Wǒ měitiān liànxí tīnglì." contains 练习 and the dictionary has no 练习
- **THEN** the gap list SHALL contain 练习 with pinyin "liànxí", the Hán Việt derived from known words, an empty meaning, and that sentence as its example

#### Scenario: Saved words leave the list
- **WHEN** an admin saves a gap word with a meaning
- **THEN** the word SHALL no longer be listed as missing a meaning
