## ADDED Requirements

### Requirement: Admin CRUD and lightweight paginated table for HSK decks and grammar
The system SHALL let platform admins browse (server-paginated at up to 50 rows per page, filterable by deck/level/query), create, edit, soft-delete, and restore original entries for HSK vocabulary (`tu_vung_mau`), separable verbs (`dong_tu_ly_hop`), measure words (`luong_tu`), business vocabulary (`tu_thuong_mai`), and grammar (`grammar`) across HSK 1–6 and 7–9, storing only overrides in `app.zh_pack_edits` via `api.*` with audit logging.

#### Scenario: Non-admin is refused pack edits
- **WHEN** a teacher or learner calls any admin pack write or reads admin pack edit endpoints
- **THEN** the database RLS / `assert_platform_admin()` and HTTP routes SHALL refuse with 403 and write zero rows

#### Scenario: Admin adds, edits, soft-deletes, and restores an item
- **WHEN** a platform admin edits an HSK 1 word, adds a new separable verb, soft-deletes a grammar point, and later restores an edited item
- **THEN** `get-admin-pack-items` SHALL reflect each state (`edited`, `added`, removed, then `base`), every write SHALL be audited, and `get-zh-pack-edits` SHALL return `304 Not Modified` when the ETag is unchanged

### Requirement: Safe Excel export and previewed import per HSK pack
The system SHALL export any merged HSK vocab/separable-verb/measure-word/grammar pack to `.xlsx` and import `.xlsx` files through a preview step that flags each row as `new`, `changed`, `unchanged`, or `rejected` with a reason, refusing oversized files, zip bombs, and formulas before applying accepted rows in a single transaction.

#### Scenario: Excel round-trip updates a pack safely
- **WHEN** an admin exports `vocab:dong_tu_ly_hop:2` to `.xlsx`, edits one row, adds one row, and runs preview then apply
- **THEN** preview SHALL report 1 changed and 1 new row, apply SHALL persist both in one transaction, and any row with a formula or invalid field SHALL be rejected
