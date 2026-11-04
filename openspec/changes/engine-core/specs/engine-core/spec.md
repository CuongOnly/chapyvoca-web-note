## ADDED Requirements

### Requirement: Nothing leaks after destroy
A scope SHALL release every listener, timer, frame task and animation it registered when disposed.

#### Scenario: Mount and destroy twenty times
- **WHEN** a game using a scope is mounted and destroyed 20 times
- **THEN** listener and timer counts SHALL return to baseline
