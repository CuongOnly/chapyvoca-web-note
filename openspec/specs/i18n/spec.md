# i18n Specification

## Purpose
User-facing text in Vietnamese by default with English on request, no missing translations shipped, and locale-aware formatting.

## Requirements

### Requirement: Vietnamese by default, English on request
The app SHALL start in Vietnamese and SHALL let the teacher switch the whole interface (Console, Stage, phone remote) to English and back.

#### Scenario: First start
- **WHEN** the app opens with no saved language preference
- **THEN** every interface string SHALL be Vietnamese and `<html lang>` SHALL be `vi`

#### Scenario: Teacher switches to English
- **WHEN** the teacher selects English in the Console
- **THEN** the Console, Stage and remote shells SHALL show English text within one second, `<html lang>` SHALL be `en`, the choice SHALL survive a reload, and a game already on screen SHALL use English from its next mount

### Requirement: No missing translations ship
Every key in a `vi.json` dictionary SHALL exist in the matching `en.json` with the same parameters, and the check SHALL run inside `pnpm check`.

#### Scenario: Key missing in English
- **WHEN** a key exists in `vi.json` but not in `en.json`
- **THEN** `pnpm i18n:check` SHALL exit non-zero and name the file and key

#### Scenario: Missing key at runtime
- **WHEN** code asks for a key absent from the active dictionary
- **THEN** the localizer SHALL fall back to Vietnamese, then to the key itself, and never throw

### Requirement: Formatting follows the language
Numbers, dates and lists SHALL be formatted with `Intl` for the active locale; question content entered by the teacher SHALL never be translated.

#### Scenario: Score shown in English
- **WHEN** the locale is `en` and a team has 1250 points
- **THEN** the scoreboard SHALL show `1,250` (and `1.250` in `vi`)

### Requirement: Locale choice is stored without credentials storage
The chosen locale SHALL be persisted through an injected preference port, never through localStorage, and an unknown saved value SHALL fall back to Vietnamese.

#### Scenario: Corrupted saved preference
- **WHEN** the saved preference is a value other than vi or en
- **THEN** the locale store SHALL start in Vietnamese
