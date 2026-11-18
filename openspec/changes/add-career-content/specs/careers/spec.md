# Spec Delta

## ADDED Requirements

### Requirement: Career lessons are filled from the topic keywords and all matching examples
Each career lesson SHALL list its keyword words and the work-notebook words whose meaning matches the lesson, and SHALL list every example sentence that contains one of the lesson words (two characters or more), sentences matching more lesson words first, each sentence in only one lesson of a career.

#### Scenario: Accounting lesson
- **WHEN** the career packs are built
- **THEN** the lesson "Hoá đơn & thuế" lists 发票 and 税号 and its phrases include sentences containing them

### Requirement: Admins update a career with an Excel file
The admin console SHALL let an admin download one career as Excel, import an edited file with a preview that lists problems by sheet and row and shows before/after counts, apply it so learners see it, and restore the original.

#### Scenario: Broken file
- **WHEN** an imported file has a vocabulary row without pinyin
- **THEN** the preview lists the sheet "Từ vựng" and the row, and the file cannot be applied

#### Scenario: Edit then restore
- **WHEN** an admin applies an edited career and later presses "Khôi phục bản gốc"
- **THEN** learners first see the edited content and then the original again

### Requirement: Long phrase lists are shown in pages
The learner lesson SHALL show phrases 30 at a time with a control to show more, and SHALL hide the dialogue tab when the lesson has no dialogue.

#### Scenario: Lesson with 800 phrases
- **WHEN** a learner opens the phrases tab
- **THEN** 30 phrases are shown with "Xem thêm"
