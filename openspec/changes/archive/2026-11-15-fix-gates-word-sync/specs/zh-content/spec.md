## ADDED Requirements

### Requirement: Unchanged word lists are not downloaded again
The system SHALL tag the public admin word list with a content version and SHALL answer a request carrying the current version with 304 and no body.

#### Scenario: Learner reloads without admin edits
- **WHEN** a browser requests the word list with the ETag it received earlier and no admin edit happened since
- **THEN** the server SHALL reply 304 Not Modified with an empty body
