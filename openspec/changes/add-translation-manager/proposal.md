## Why
Translators must add English for every interface text and admin content without touching code, and see what is missing.

## What Changes
- DB: `app.i18n_message` (key, source code|content, vi, en, params, status, updated_by/at) + `api.publish_code_messages`
  (maint, deploy-time upsert from `i18n-catalog.json`; removed keys marked obsolete, never deleted silently),
  `api.set_message_en`, `api.apply_message_import`, `report.i18n_messages`, `report.i18n_published` (what clients fetch).
- Admin UI `/admin/translations`: search, filter (missing English / changed Vietnamese / obsolete / source), table with the
  Vietnamese text read-only and an English input per row, autosave, placeholder check (`{name}` must match), progress %.
- New keys appear automatically: code keys on each deploy, content keys when an admin creates content.
- Excel (ExcelJS on the server): export **missing English only** or **full**; import the same layout → preview (new / changed /
  rejected rows with reasons) → confirm → one transaction. Columns: key · source · Vietnamese · English · notes.
- Clients fetch `report.i18n_published` when online and cache it (ADR-0013 §3).

## Options
1. **DB catalog + server ExcelJS (chosen)** — single source for all admins, audited, offline-safe via cache; adds one server dependency (ADR-0013).
2. Edit `en.json` in Git through a CMS — no DB work, but every fix needs a deploy and content keys have no home.
3. External TMS (Crowdin, Lokalise) — rich, but paid, data leaves our servers, extra account management.

## Out of scope
- Teacher questions and rosters (class data, never in the catalog). Languages other than vi/en. Machine translation.

## Impact
- Depends on: add-i18n-vi-en (extract), add-admin-console (role, /admin), server-core, db-data-layer.
- Security: hostile Excel fixtures (formulas, HTML, huge sheets, zip bombs), size/row caps, platform_admin only.
- Size: L → design after dependencies ship. ADR-0013.
