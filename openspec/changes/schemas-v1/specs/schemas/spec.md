## ADDED Requirements

### Requirement: Inputs are parsed at every boundary
Every external input SHALL be parsed by a shared Zod schema before use.

#### Scenario: Roster row with an unknown key
- **WHEN** a roster row contains the key `__proto__`
- **THEN** parsing SHALL fail with error key `error.validation` and nothing SHALL be stored
