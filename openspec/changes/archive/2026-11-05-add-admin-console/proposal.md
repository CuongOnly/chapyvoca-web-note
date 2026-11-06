## Why
The owner needs one place to configure the whole ChapyVoca website without a code release: language, look, games,
page content and import limits. Today every such value is a constant in code.

## What Changes
- **Separate app `05-source/frontend/app-admin`** (React + Vite, own build/URL/CSP/size budget); the classroom app never imports or downloads it
  (dependency-cruiser rule `classroom-not-admin`). Role `platform_admin` (accounts spec delta); server checks the role on every call.
- Classroom reads settings network-light: `GET /public/version` on start, fetch `/public/settings` only when changed (ETag), cache in IndexedDB, no polling.
- Typed settings registry: each setting = key, Zod schema, default, group, i18n label key. Groups chosen by the owner:
  1. Language & look — default locale, English enabled, default theme per grade band, effects intensity, quiet mode default.
  2. Games & features — enable/disable each game, phone remote, volunteer tiles, default think time.
  3. Page content — maintenance banner, support contact, about page, privacy policy (vi + en via the translation catalog).
  4. Import limits — max file size, max rows for roster/question import (capped by hard limits in code).
- DB: `app.site_setting` (global, RLS read-all) + `api.set_site_setting` (asserts platform_admin, validates against the
  registry, audit row) + `report.site_settings`; public `GET /settings` cached; client keeps the last copy for offline use.
- Admin UI: grouped form, change history, reset to default.

## Options
1. **Typed registry + one row per setting (chosen)** — each setting validated by its own Zod schema, audited, easy to add. Reuses schemas, api.*/report.* pattern.
2. One JSON document for all settings — simple, but whole-document writes race and validation errors are coarse.
3. Admin as a lazy route inside the classroom app — rejected by owner: shares bundle, CSP and risk with games.
4. Environment variables — needs a redeploy for every change; not editable by the owner.

## Out of scope
- Security settings (passwords, 2FA, session lifetime, rate limits) — fixed in code (ADR-0013 §5).
- Per-school overrides (owner chose whole-website scope).
- Translation editing and Excel → `add-translation-manager`.

## Impact
- Depends on: server-core, server-auth, db-data-layer (phase 3). Specs: new `admin-console`; delta to `accounts` (role).
- Size: L (accounts + data layer) → design after the dependencies ship. ADR-0013.
