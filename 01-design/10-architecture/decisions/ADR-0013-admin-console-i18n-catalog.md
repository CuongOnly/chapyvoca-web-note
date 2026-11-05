# ADR-0013 — Admin console, translation catalog and ExcelJS on the server

Status: Proposed (owner decisions 2026-11-04, pending review) · Date: 2026-11-04 ·
Changes: openspec/changes/add-i18n-vi-en, add-admin-console, add-translation-manager

## Context
The owner wants Vietnamese by default with English, and one admin area that configures the whole website. Every interface
text (from code or added by admins) must appear automatically in a translation manager with an English input, with Excel
export (missing English only, or everything) and Excel import. Backend stays Node.js + Fastify (ADR-0005, owner chose option A).

## Decision
1. **Scope = whole website.** New role `platform_admin` (not per school). Settings and translations are global rows, not
   school-scoped; RLS keeps them readable by everyone, writable only through `api.*` functions that assert `platform_admin`.
2. **One message catalog, two sources.** `source = 'code'` keys come from every `vi.json` (extracted by `pnpm i18n:extract`
   and published on deploy through a `maint.*` function); `source = 'content'` keys are created by admin content (banners,
   about/privacy pages, game names, setting labels). Teacher questions and class rosters are class data and are **never** in the catalog.
3. **Runtime layering.** Bundled `vi.json`/`en.json` ship with the app (works offline); published catalog overrides are
   fetched when online, cached in IndexedDB, and applied on top. Fallback order: active locale → `vi` → key.
4. **Excel on the server with ExcelJS** (MIT). Export: missing-English or full workbook. Import: platform admin only,
   size and row caps, Zod validation per row, preview diff, then one transactional apply; cells are data, never formulas
   (formulas and HTML are rejected). The teacher bundle gains no bytes.
5. **Admin is a separate app** (owner, 2026-11-04): `05-source/frontend/app-admin` — own Vite build, own URL (admin subdomain or /admin served by its own build), own CSP and size budget. `app-classroom` never imports or downloads admin code (dependency-cruiser rule `classroom-not-admin`); both reuse `contracts`, `schemas`, `ui`, `api-client`.
6. **Network-light classroom.** On start (when online) the classroom app makes one tiny `GET /public/version` call (settings + catalog versions, ~100 B); it downloads `/public/settings` or `/public/i18n/<locale>` only when a version changed (ETag/304), caches them in IndexedDB, and never polls. During a lesson games make no network calls (rule 5).
7. **Security settings are not admin-editable** (password rules, 2FA, session lifetime, rate limits stay in code).


## Consequences
+ Translators work in Excel without touching code; new keys appear without manual registration.
+ Offline classroom mode keeps working with bundled dictionaries.
+ Classroom bundle and frame budget are untouched by admin features; admin can grow (tables, Excel UI) without risk to games.
− Two frontend apps to build and deploy; shared pieces must live in packages, not be copied (rule of three).
− New runtime dependency on the server (ExcelJS) → pinned, audited, parsed with limits (SEC-25, hostile fixtures).
− Admin features need server-auth + db-data-layer first (phase 3); the i18n core ships earlier on its own.
− Accounts spec gains a role; authorization tests must cover `platform_admin` vs teacher.
