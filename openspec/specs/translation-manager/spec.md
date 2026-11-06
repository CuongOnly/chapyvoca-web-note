# translation-manager Specification

## Purpose
Translation manager (ADR-0013): every interface text is listed automatically, admins add English inline or through an Excel round-trip with per-row preview and hostile-file guards, and clients overlay the published English offline-first.

## Requirements

### Requirement: Every interface text is listed automatically
Every key from the code dictionaries and every admin content text SHALL appear in the translation manager without manual registration.

#### Scenario: Developer adds a button
- **WHEN** a release adds key `console.next` to a `vi.json`
- **THEN** after deploy the translation manager SHALL list it with its Vietnamese text and an empty English field

### Requirement: Excel round-trip
Platform admins SHALL export missing-English or all messages to .xlsx and import the same layout back after a preview.

#### Scenario: Export missing English
- **WHEN** an admin exports "missing English"
- **THEN** the workbook SHALL contain exactly the messages whose English is empty, with key, source and Vietnamese columns

#### Scenario: Import with a broken placeholder
- **WHEN** an imported row's English drops a `{name}` placeholder present in Vietnamese
- **THEN** the preview SHALL reject that row with a reason and the other valid rows SHALL be applicable

#### Scenario: Hostile workbook
- **WHEN** an uploaded file is larger than the cap, contains formulas, or is not a valid .xlsx
- **THEN** the import SHALL be refused before any row is written
