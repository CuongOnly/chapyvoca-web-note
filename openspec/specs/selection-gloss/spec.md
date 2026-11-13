# selection-gloss Specification

## Purpose
Select-to-gloss in dialogues and practice passages using only authored pinyin and translations plus the system dictionary.

## Requirements

### Requirement: Select to gloss with authored data only
In dialogues and practice passages, selecting text SHALL show its pinyin, the touched dictionary words and the lesson's translation of the whole sentence. Pinyin SHALL come from the lesson's authored pinyin aligned to characters. When alignment fails, automatic pinyin SHALL be labelled. No machine translation SHALL be shown, and missing dictionary words SHALL be labelled.

#### Scenario: One character selected
- **WHEN** the learner selects 光 in 欢迎光临！请问您需要什么？
- **THEN** the panel shows guāng labelled "pinyin của bài", the word 光临 from the dictionary, and the lesson's translation of the sentence

#### Scenario: Whole sentence selected
- **WHEN** the learner selects the whole sentence
- **THEN** the panel shows exactly the authored pinyin and translation
