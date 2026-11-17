## ADDED Requirements

### Requirement: Teachers can back up question pictures to their own Google Drive
The system SHALL offer a backup action in the classroom setup panel that, only when the teacher starts it and not while presenting or playing, copies every question picture not yet backed up to a ChapyVoca folder in the teacher's Google Drive with the drive.file scope, SHALL upload the original bytes unchanged, and SHALL keep the local copy for offline lessons.

#### Scenario: Second backup
- **WHEN** the teacher runs the backup again without adding pictures
- **THEN** no picture SHALL be uploaded twice

#### Scenario: Presenting
- **WHEN** the teacher is presenting or a game is running
- **THEN** the backup button SHALL be disabled
