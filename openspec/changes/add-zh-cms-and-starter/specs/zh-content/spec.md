## ADDED Requirements

### Requirement: Admin CRUD and Excel sync for HSK vocabulary, grammar, and separable verbs
The system SHALL allow platform admins to list (paginated, lightweight table), create, edit, soft-delete, export to `.xlsx`, and import from `.xlsx` (with row-level preview and formula/zip-bomb checks) items across HSK vocabulary, grammar, separable verbs (`dong_tu_ly_hop`), and measure words (`luong_tu`), storing overrides in PostgreSQL while preserving offline static packs and ETag/versioned client updates.

#### Scenario: Admin edits an HSK word and learners receive it without re-downloading unchanged packs
- **WHEN** a platform admin edits an HSK 1 word or imports an `.xlsx` sheet and applies the preview
- **THEN** the change SHALL be audited and saved via `api.*`, the content version SHALL advance, and learners SHALL receive the updated entry while unchanged decks return 304

### Requirement: Starter module before HSK 1
The system SHALL provide a Starter ("Mở đầu") learning section positioned before HSK 1 covering Pinyin (initials, finals, tones, tone sandhi), foundational radicals, and basic stroke rules, manageable via the same admin CMS and `.xlsx` import/export.

#### Scenario: Beginner opens Starter before HSK 1
- **WHEN** a learner selects "Mở đầu" before HSK 1
- **THEN** the learner SHALL see structured Pinyin, radical, and stroke lessons with audio pronunciation and zero extra admin bundle weight

### Requirement: Separate admin deployment under chapyvoca.io.vn
The admin console SHALL be deployed separately under `chapyvoca.io.vn/admin/` (sharing the canonical domain for auth cookies) without adding any admin JS/CSS bytes to the public classroom bundle.

#### Scenario: Public visitor loads chapyvoca.io.vn
- **WHEN** a visitor opens `https://chapyvoca.io.vn/`
- **THEN** zero admin assets SHALL be loaded, while `https://chapyvoca.io.vn/admin/` serves the isolated admin app
