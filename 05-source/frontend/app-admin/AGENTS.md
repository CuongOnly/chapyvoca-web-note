# 05-source/frontend/app-admin — agent notes (≤30 lines; the root AGENTS.md still applies)

Purpose: ChapyVoca website admin console (ADR-0013): sign-in with TOTP, site settings by group, schools + teacher accounts, audit log.
May import: api-client, engine-kit (i18n only), schemas, ui. Never imported by app-classroom (dependency rule classroom-not-admin).
Invariants: separate Vite build under /admin/, own CSP, no source maps in dist. Every action goes through api-client (server re-checks platform_admin).
S1: passwords and enrollment codes live only in component state; never logged, never stored (no localStorage/sessionStorage).
Tests: pnpm vitest run --project dom 05-source/frontend/app-admin
