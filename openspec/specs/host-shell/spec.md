# host-shell Specification

## Purpose
The classroom web app: a teacher Console and a projector Stage that open as two windows, share language and theme, keep preferences offline, and ship without secrets.

## Requirements

### Requirement: Stage and Console stay separated
The Stage window SHALL receive only StudentPublic and game data (SEC-03).

#### Scenario: Roster update to Stage
- **WHEN** the Console sends the roster to the Stage
- **THEN** each entry SHALL contain only id, displayName, avatarId and teamId

### Requirement: Console opens a Stage that follows it
The Console SHALL open the Stage in a second window, and the Stage SHALL follow the Console's language, theme and quiet mode.

#### Scenario: Open the Stage and switch language
- **WHEN** the teacher opens the Stage from the Console and then switches the Console to English
- **THEN** within one second the Stage SHALL show English text and both windows SHALL have `<html lang="en">`

#### Scenario: Preferences survive a reload
- **WHEN** the teacher chose English, theme `g6-9` and quiet mode, then reloads the Console
- **THEN** the Console SHALL start with English, `g6-9` and quiet mode, read from IndexedDB (nothing written to localStorage)

### Requirement: The production bundle exposes no secrets
The production build SHALL use only `VITE_PUBLIC_*` variables, hidden source maps and a strict CSP, and the bundle scan SHALL fail otherwise.

#### Scenario: Secret-shaped value in the bundle
- **WHEN** a built file contains a connection string, private key or a value of a server secret variable
- **THEN** `pnpm security:scan-bundle` SHALL exit non-zero and name the file
