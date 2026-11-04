## ADDED Requirements

### Requirement: Components work at every supported width
Every Console component SHALL render without horizontal scroll from 320 to 1024 CSS px wide (MOB-01).

#### Scenario: Smallest phone
- **WHEN** a Console screen renders at 320×568
- **THEN** no element SHALL overflow horizontally and every control SHALL be at least 48×48 px
