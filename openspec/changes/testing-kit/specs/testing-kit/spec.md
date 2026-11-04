## ADDED Requirements

### Requirement: Every game passes one conformance suite
Each registered game SHALL pass the shared conformance suite before review.

#### Scenario: New game from template
- **WHEN** `pnpm new game demo-x` creates a game
- **THEN** `pnpm test:conformance` SHALL pass for it without edits
