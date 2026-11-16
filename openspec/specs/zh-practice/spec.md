# zh-practice Specification

## Purpose
Practice zone (Luyện tập): learners translate Vietnamese sentences into Chinese by typing, arranging tiles or speaking, with pinyin, read-aloud, a reaction timer, repeats for missed sentences and persistent settings.

## Requirements

### Requirement: Learners translate Vietnamese prompts into Chinese by typing, arranging tiles or speaking
The system SHALL offer a translation practice at `/luyen-dich` that shows a Vietnamese prompt from the shipped sentences or vocabulary examples, accepts an answer by typing, by arranging shuffled tiles, or by speaking, and then reveals the Chinese sentence with pinyin and a button that reads it aloud.

#### Scenario: Typed answer is compared character by character
- **WHEN** the learner types an answer and checks it
- **THEN** each character of the correct sentence SHALL be shown as right or missing/wrong, with the correct character visible, and the sentence SHALL be revealed with pinyin and a listen button

#### Scenario: Tiles rebuild the sentence
- **WHEN** the learner taps the shuffled tiles in the right order
- **THEN** the answer SHALL be accepted, and in single-character difficulty every tile SHALL be one Chinese character

#### Scenario: Speaking with tone scoring
- **WHEN** tone scoring is on and a syllable is right but its tone is wrong
- **THEN** that character SHALL be marked as a tone slip (orange) with a hint naming the needed tone and the spoken tone; with tone scoring off it SHALL count as right

### Requirement: Wrong answers come back until repeated correctly
The system SHALL put a wrong or timed-out sentence back into the session and require it to be answered correctly the configured number of times (1, 2 or 3), labelling it "Câu lặp lại · lần k/N".

#### Scenario: A wrong sentence repeats twice
- **WHEN** repeats is 2 and a sentence is answered wrong
- **THEN** the sentence SHALL come back later in the session, labelled 1/2 and then 2/2, and the session SHALL end only after both repeats are correct

### Requirement: Translation settings persist and apply at once
The system SHALL store the translation settings (time limit, timeout handling, read tiles aloud, keyboard, tile difficulty, show Vietnamese while speaking, tone scoring, auto mic, repeats) in local preferences validated by Zod, apply a change immediately without losing the current sentence, and offer "Khôi phục mặc định".

#### Scenario: Turning the timer off mid-session
- **WHEN** the learner sets the time limit to off while answering
- **THEN** the timer bar SHALL disappear and the current sentence SHALL stay

### Requirement: Practice moves from easy to hard within a level
The system SHALL present practice sentences of a level in increasing difficulty (fewer Chinese characters first, then fewer characters above the level), SHALL continue from where the learner stopped without repeating finished sentences, and SHALL let platform admins set the session size, the order and the maximum sentence length.

#### Scenario: Second session continues
- **WHEN** a learner finishes the first 10 HSK 2 sentences and starts again
- **THEN** the next session SHALL start with the 11th easiest sentence

#### Scenario: Broken data is not served
- **WHEN** an example sentence lacks pinyin or meaning, or does not contain its target word
- **THEN** it SHALL NOT appear in practice
