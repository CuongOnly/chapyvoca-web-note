# data-exposure Specification

## Purpose
The browser only ever receives what the current screen needs. Account data (S1), secrets, certificates and server internals never
reach the frontend bundle, network responses, browser storage or logs. Rules: 01-design/80-standards/40-SECURE-CODING.md (SEC-*).

## Requirements

### Requirement: Responses are allowlisted by the shared contract
Every API response SHALL be produced by `serializeResponse(contract, data)`, which parses with the contract's `.strict()` response schema and drops unknown fields.

#### Scenario: Extra column from the database is not leaked
- **WHEN** a `report.*` view returns a column that is not in the contract's response schema
- **THEN** the HTTP response body SHALL NOT contain that column

#### Scenario: Account secrets cannot be serialised
- **WHEN** any route's data contains fields named like `passwordHash`, `totpSecret`, `recoveryCodes`, `resetToken` or `sessionId`
- **THEN** the response body SHALL NOT contain them

### Requirement: Errors reveal nothing internal
Error responses SHALL contain only `errorKey` and `correlationId`.

#### Scenario: Database error
- **WHEN** a request fails with a PostgreSQL error
- **THEN** the body SHALL NOT contain SQL text, constraint names, stack traces or file paths, and the full error SHALL appear only in the redacted server log with the same correlationId

### Requirement: No credentials in browser-readable places
Session credentials SHALL exist only in httpOnly, Secure, SameSite=Lax cookies.

#### Scenario: Storage audit after sign-in
- **WHEN** a teacher has signed in and used the app
- **THEN** `localStorage`, `sessionStorage`, IndexedDB, `document.cookie` and the URL SHALL contain no session, refresh, reset or TOTP value

### Requirement: The frontend bundle contains no secrets
The production build SHALL fail when the bundle contains private keys, certificates, `.env` values other than `VITE_PUBLIC_*`, or token/password patterns.

#### Scenario: A secret env var is referenced in client code
- **WHEN** client code references `import.meta.env.VITE_DB_PASSWORD`
- **THEN** `pnpm build` SHALL fail at the bundle scan step and name the variable

#### Scenario: Source maps
- **WHEN** the production build completes
- **THEN** no `.map` file SHALL be served from the public origin

### Requirement: Authenticated data is never cached
Responses to authenticated requests SHALL carry `Cache-Control: no-store`, and the service worker SHALL NOT cache `/api/**` or auth routes.

#### Scenario: Shared classroom computer
- **WHEN** a teacher signs out and another user opens the app offline
- **THEN** no previous teacher's API responses SHALL be available from any cache

### Requirement: The projector window gets the public view only
The Stage window SHALL receive only `StudentPublic` and game data over the stage channel.

#### Scenario: Stage channel message
- **WHEN** the Console sends a roster update to the Stage
- **THEN** each student entry SHALL contain only id, displayName, avatarId and teamId

#### Scenario: Teacher shows full names
- **WHEN** the class teacher enables "show full names on Stage"
- **THEN** displayName SHALL carry the full name and the entry SHALL still contain no other field
