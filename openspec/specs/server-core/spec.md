# server-core Specification

## Purpose
Fastify server core: shared HTTP contracts, one route builder (Zod in, strict out), one error path ({errorKey, correlationId}), security plugins (CSP, CORS, CSRF origin check, rate limits) and one module per action over the SQL data API.

## Requirements

### Requirement: Responses never leak internals
Every route SHALL serialize through its contract and errors SHALL contain only errorKey and correlationId.

#### Scenario: Database error
- **WHEN** a route fails with a PostgreSQL error
- **THEN** the response SHALL contain no SQL text and the log SHALL contain the redacted error with the same correlationId

### Requirement: Abuse is rate-limited per route group
Each contract SHALL name a rate group (login, reset, sync, default) and the server SHALL answer 429 with errorKey error.rateLimited once the group limit is exceeded.

#### Scenario: Device floods sync
- **WHEN** one client sends more than 120 sync requests within a minute
- **THEN** further requests SHALL get 429 until the window passes
