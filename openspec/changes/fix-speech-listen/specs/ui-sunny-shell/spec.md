# Spec Delta

## ADDED Requirements

### Requirement: The microphone keeps listening until the learner has spoken
After the learner presses the microphone, the app SHALL keep listening until the learner speaks and pauses, presses Stop, or 8 seconds pass without speech; a session ended early by the browser SHALL be re-opened, and Stop SHALL score what was heard.

#### Scenario: The browser ends the session before the learner speaks
- **WHEN** the recognizer ends with no result one second after the mic was pressed
- **THEN** listening continues and the sentence the learner then says is scored

### Requirement: Long passages are read completely
Reading aloud SHALL speak long passages sentence by sentence so the browser does not cut them off.

#### Scenario: Learner plays a reading passage
- **WHEN** a passage of several sentences is read aloud
- **THEN** every sentence is spoken
