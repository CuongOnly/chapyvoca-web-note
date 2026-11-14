# ui-sunny-shell Specification

## Purpose
The public website frame and home page in the sunny ChapyVoca style: header, tablet rail, phone bottom bar, sitemap footer, learning map, game arena and an interactive Chinese study board fed by the content packs.

## Requirements

### Requirement: Public pages share the sunny frame
Every public page SHALL use the sunny frame: a header with the main menu and a learner chip, and a sitemap footer. Phones SHALL get a bottom bar with a centre review button, and tablets a left icon rail. Every target SHALL stay at least 48 px from 320 to 1920 px, including at 200% text size.

#### Scenario: Smallest phone with large text
- **WHEN** the home page opens at 320×568 with 200% text
- **THEN** there is no horizontal scroll and every link and button is at least 48×48 px

### Requirement: Home shows real Chinese content
The home study board SHALL show rows from the shipped Chinese packs for the tabs Ngữ pháp, Động từ ly hợp, Lượng từ and Từ vựng thương mại. Each row SHALL have a listen button when speech synthesis is available.

#### Scenario: Switch to separable verbs
- **WHEN** the visitor selects the "Động từ ly hợp" tab
- **THEN** the first row shows 上班 with its pinyin, meaning and a tagged example

### Requirement: Home command deck with instant 3D word flip
The home page SHALL display a daily mission command deck showing the learner's XP progress, streak count, a quick-resume link for their preferred HSK level (defaulting to `/hoc/tu-vung`), and an interactive word-of-the-day 3D flip card that learners can flip in place to reveal pinyin, Vietnamese meaning and an example sentence.

#### Scenario: Flip the word of the day card on the home page
- **WHEN** a visitor opens the home page and clicks the word-of-the-day flip card
- **THEN** the card flips to reveal the pinyin and Vietnamese meaning, and clicking the quick-resume CTA navigates to the study corner
