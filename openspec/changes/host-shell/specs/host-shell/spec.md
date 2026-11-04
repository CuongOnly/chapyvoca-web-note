## ADDED Requirements

### Requirement: Stage and Console stay separated
The Stage window SHALL receive only StudentPublic and game data (SEC-03).

#### Scenario: Roster update to Stage
- **WHEN** the Console sends the roster to the Stage
- **THEN** each entry SHALL contain only id, displayName, avatarId and teamId
