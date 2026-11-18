# Spec Delta

## ADDED Requirements

### Requirement: Classroom questions default to Chinese
The question card in the classroom setup panel SHALL offer the subject "Tiếng Trung" (`chinese`) first and select it by default; imported files whose subject column says "Tiếng Trung", "Trung", "Hoa ngữ", "Chinese" or "zh" SHALL be stored as `chinese`.

#### Scenario: Teacher imports a file without a subject column
- **WHEN** a teacher imports a question file without a subject column and leaves the default
- **THEN** the questions are saved with subject `chinese`

### Requirement: Glossed words are touch-sized
On touch screens every glossed Chinese word SHALL have a tap area of at least 48×48 px.

#### Scenario: Learner taps a word in "Đọc mỗi ngày"
- **WHEN** a learner on a phone views a reading passage
- **THEN** every glossed word measures at least 48×48 px
