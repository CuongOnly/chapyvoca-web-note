# sync-v1 Specification

## Purpose
Classroom events reach the server without loss or duplicates: the teacher connects and syncs on demand (never during a game), local classes and lessons map to server ids, batches retry with full jitter and are idempotent by device, sequence and client keys.

## Requirements

### Requirement: No loss and no duplicates
Re-sending events SHALL never create duplicates and an interrupted sync SHALL resume.

#### Scenario: Network drops mid-batch
- **WHEN** the connection drops after the server stored a batch
- **THEN** the retry SHALL store 0 new events and the outbox SHALL be empty
