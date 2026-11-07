# zh-learning-plus Specification

## Purpose
Speaking practice with tone-level correction, word lookup inside sentences (project dictionary plus admin-added words) and review across vocabulary, sentences and grammar in the Chinese study corner.

## Requirements

### Requirement: Speaking practice with tone-level correction
When the learner presses the mic, the app SHALL listen in zh-CN and mark every character of the target as right, wrong tone or missing, showing the expected pinyin and the pinyin it heard. Homophones SHALL count as the same sound. Practice SHALL award only positive XP. The app SHALL NOT listen in classroom mode.

#### Scenario: Wrong tone
- **WHEN** the target is 妈妈买马 and the learner is heard as 妈妈买妈
- **THEN** the last character is marked as a tone slip showing mǎ (expected) and mā (heard)

### Requirement: Words in a sentence explain themselves
Sentences in the speaking, sentence and reading corners SHALL be segmented with the project dictionary plus the admin words. Hovering, tapping or focusing a word SHALL show its pinyin, meaning, word type and Hán Việt.

#### Scenario: Admin adds a word
- **WHEN** an admin saves 熊猫 (xióngmāo, "gấu trúc")
- **THEN** the public word list returns it, and learners see that meaning when they hover 熊猫
