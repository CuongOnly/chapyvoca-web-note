# roster-editor Specification

## Purpose
Teacher creates and picks classes on the device: paste a list, even teams, the chosen class reaches games as StudentPublic only, JSON backup with confirm-before-overwrite.

## Requirements


### Requirement: Create a class from a pasted list
The teacher SHALL create a class by pasting one full name per line and choosing a team count; students SHALL be spread evenly over the teams.

#### Scenario: Paste six names into three teams
- **WHEN** six names are pasted with three teams and saved
- **THEN** the class SHALL have six students, two per team, each with a display name taken from the given name

#### Scenario: Duplicate given names
- **WHEN** two students share the same given name
- **THEN** their display names SHALL differ

#### Scenario: Invalid list
- **WHEN** the list is empty or has more than 100 names
- **THEN** nothing SHALL be saved and a friendly error SHALL be shown

### Requirement: The chosen class reaches the game
The class chosen in the setup panel SHALL be given to the running game as StudentPublic data only (no full names).

#### Scenario: Pick a class
- **WHEN** the teacher picks a saved class
- **THEN** the game roster SHALL contain its students with id, displayName, avatarId and teamId only

### Requirement: Classes survive reloads and can be backed up
Saved classes SHALL be listed after a reload; a class SHALL be exportable as a file and importable again, asking before it replaces a class with the same id.

#### Scenario: Reload keeps the class
- **WHEN** a class is saved and the page reloads
- **THEN** the class picker SHALL list it and select the most recent class
