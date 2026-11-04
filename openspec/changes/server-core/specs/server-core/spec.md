## ADDED Requirements

### Requirement: Responses never leak internals
Every route SHALL serialize through its contract and errors SHALL contain only errorKey and correlationId.

#### Scenario: Database error
- **WHEN** a route fails with a PostgreSQL error
- **THEN** the response SHALL contain no SQL text and the log SHALL contain the redacted error with the same correlationId
