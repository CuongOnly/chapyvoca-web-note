# Spec Delta

## ADDED Requirements

### Requirement: Workbook examples are merged only when their pinyin matches
The workbook import SHALL add an example to a word only when the example's pinyin aligns with every character of the sentence, SHALL space run-together pinyin by word, and SHALL NOT add a sentence the word already has.

#### Scenario: Pinyin written without spaces
- **WHEN** a workbook example reads "我爱我的家人。" with pinyin "Wǒàiwǒdejiārén."
- **THEN** the word gains the example with pinyin "Wǒ ài wǒ de jiārén."

#### Scenario: Pinyin that does not match
- **WHEN** a workbook example's pinyin is missing syllables of the sentence
- **THEN** the example is not added

### Requirement: Examples rotate randomly
A word with more than three examples SHALL show three of them starting at a random one, with a control that shows the next ones; the home board and review cards SHALL show a randomly chosen example.

#### Scenario: Learner asks for other examples
- **WHEN** the learner presses "Ví dụ khác" on a word card
- **THEN** the next three examples are shown and the button stays in place
