## Context
ADR-0013: one DB catalog for every interface text, Excel round-trip with ExcelJS on the server, classroom applies published English offline-first.

## Decisions
- Catalog `app.i18n_messages`; code keys published at deploy by `maint.publish_code_messages` (pnpm i18n:publish, role classplay_maint); removed keys → obsolete; existing English never overwritten by a deploy.
- Deploy writes allowed by RLS only for a classplay_maint (or superuser) login session — not by a settable flag (migration V0001, after review).
- One translation check shared by admin UI and server (`checkTranslation`: placeholders equal, no HTML tags, no formula prefix, ≤ 2000 chars).
- Upload guard order: request body ≤ 2.8 MB (route bodyLimit) → file ≤ 2 MB → real (streamed) unzipped bytes ≤ 20 MB and ≤ 200 entries → ExcelJS parse → any formula cell rejects the file → layout + ≤ 5000 rows. Forged zip headers are covered by a test.
- Export cells are text; values that look like formulas get a `'` prefix (CSV/Excel injection).
- Binary responses: contract flag `binary` → `content-disposition: attachment`.

## Dependencies
- exceljs 4.4.0 (MIT; ADR-0013). Pulls old transitive packages (uuid 8 moderate advisory in v3/v5/v6 buffer API, unused by ExcelJS; deprecated fstream/inflight/rimraf/glob). `pnpm audit --audit-level=high` clean. Revisit when ExcelJS 5 ships.
- fflate 0.8.3 (MIT) — already in the stack (content package); now also a server runtime dependency for the streamed zip-bomb guard.

## Rejected
- Trusting declared zip sizes (bypassable).
- Translating in Git/CMS (needs deploys), external TMS (data leaves our servers).
