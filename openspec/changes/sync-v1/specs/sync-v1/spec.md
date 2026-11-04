## ADDED Requirements

### Requirement: No loss and no duplicates
Re-sending events SHALL never create duplicates and an interrupted sync SHALL resume.

#### Scenario: Network drops mid-batch
- **WHEN** the connection drops after the server stored a batch
- **THEN** the retry SHALL store 0 new events and the outbox SHALL be empty
