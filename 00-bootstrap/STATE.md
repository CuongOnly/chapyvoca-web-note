# STATE — keep <= 60 lines. Humans review; agents append <= 3 lines per task.

## Now
- Phase 0: device survey + perf spike (see PERFORMANCE.md §1). Target `low` device: <TBD>.

## Decided (see 01-design/10-architecture/decisions/)
- ADR-0015 (accepted 2026-11-06): Chinese learning zone from SyncLearn (static packs, local progress), sunny public design.
- ADR-0014 (accepted): public landing at / + single-page classroom app /lop-hoc with full-screen presentation; no separate Stage window.
- ADR-0013 (accepted 2026-11-05): platform_admin console (whole website), DB translation catalog (code + admin content), ExcelJS on server; Fastify kept.
- ADR-0012 (accepted): public name ChapyVoca, mascot Chapy (capybara); brand tokens; favicon/OG/JSON-LD; codename stays in code.
- ADR-0011 (accepted): final review — name policy (a), strict CSP, UX-01…07 teacher time, MOB-01…12 phone-first, interim gates.
- ADR-0001 (accepted): PWA, local-first, game plugins, typed questions, event log.
- ADR-0002 (accepted): agent skills (Emil, GSAP, text-to-lottie, animate) pinned; media ladder; no new runtime deps.
- ADR-0010 (accepted): standards CC/TS/SQL/SEC/ALG + review checklist; data-exposure spec; ESLint/sqlfluff/scan-bundle drafts.
- ADR-0009 (accepted): numbered domains 00–10; one responsibility per file; one action per file per layer (api.sync_events rename).
- ADR-0008 (accepted): 8-step workflow skills cp-* for all agents; template-first structure; pg wrappers instead of Drizzle.
- ADR-0007 (accepted): own Web Audio AudioManager (replaces Howler), ZzFX rendered at author time, ffmpeg media pipeline + budgets.
- ADR-0006 (accepted): data layer in PostgreSQL — writes via api.* functions, reads via report.* views, jobs via maint.*; app has no table grants.
- ADR-0005 (accepted): TypeScript everywhere; server = Node.js 24 + Fastify + Better Auth; DB = PostgreSQL 18 (RLS) (Drizzle dropped by ADR-0008).
- ADR-0004 (accepted): S1 accounts = high security; S2 roster (name, age, class) = internal, shown on Stage, no field encryption.
- ADR-0003 (accepted): rulesync (one rule source) + OpenSpec (spec-first changes) + superpowers skills + lefthook/CI gates.

## Next
- Next: owner runs pnpm db:setup-env + pnpm admin:bootstrap (DB schema already applied on 127.0.0.1/ChapySync, PG 18.6) → more games (Hex Conquest next) → ui-stage-components, testing-kit; rerun reviewers; ui-stage-components (rest); engine-audio media pipeline (needs ffmpeg).
3. content: Excel/CSV importer with hostile fixtures.

## Open risks
- Recovery codes: spec says hashed, Better Auth stores them encrypted — owner to choose (a) own hashed flow (b) ADR exception (c) disable, admin re-issues enrollment code (recommended).
- Target hardware unknown (smart-board OS/browser/RAM).
- Legal review (smaller scope after ADR-0004): basic duties for roster data + account/consent flow (Law 91/2025/QH15, Decree 356/2025/ND-CP).
- Excel parser: read-excel-file chosen by owner (2026-11-05); zip sizes are declared, Worker timeout bounds abuse.

## Log (newest first; <= 3 lines each)
- 2026-11-06: ui-sunny-shell shipped (ADR-0015) — sunny public frame (header, rail, bottom bar, footer sitemap), home = learning map + game arena + interactive Chinese board; perf BLOCK → fixed → PASS.
- 2026-11-06: zh-content shipped (ADR-0015) — SyncLearn Chinese content as 77 static packs (12,567 words, 6,500 sentences, 519 grammar, 1 reading), Zod loader, SW runtime cache; security PASS.
- 2026-11-06: phone-remote shipped (restored by owner) — server relay SSE + POST, host approval + 3-digit confirm, phone /remote (judge, volunteers, quiet, wake lock); security + perf BLOCK → fixed → PASS.
- 2026-11-05: phone-remote dropped by owner — the web app already works on phones; presenter clicker covers walking around.
- 2026-11-05: game-alchemist-match shipped — game 3 (pairs questions from the bank, tap-tap matching, team turns, +10 per board); host QuestionProvider; perf review BLOCK → fixed → PASS.
- 2026-11-05: volunteer-answers shipped — volunteer tiles (least-called first), tile + Next = one judged turn, 30-second recap with positive tags.
- 2026-11-05: sync-v1 shipped — teacher-triggered classroom sync (sign-in, class + roster + sessions mapped, batches idempotent, full-jitter retry); V0002 client keys; review PASS + 6 Medium fixed.
- 2026-11-05: admin console + translation manager shipped — /admin/ app (settings, schools, teachers, audit, translations), Excel round-trip with streamed zip-bomb guard, classroom applies settings + published English offline-first; first versioned migration V0001.
- 2026-11-05: live DB — PostgreSQL 18.6 local (pg_hba: localhost only), schema applied to ChapySync (no seed), 53 SQL checks on chapysync_test. Admin console parts 1–2 merged (API + separate /admin/ app); db:setup-env + admin:bootstrap tools.
- 2026-11-05: server-auth shipped — Better Auth 1.7.12 (Argon2id, no sign-up, TOTP enforced + admin enrollment code, per-account lockout, token only in httpOnly cookie), schema auth + role classplay_auth. Review BLOCK → fixed → PASS.
- 2026-11-05: server-core shipped — Fastify + 11 shared contracts, one module per action over api.*/report.*, CSP/CORS/CSRF/rate limits, errors = {errorKey, correlationId}; auth seam denyAll until server-auth. security-reviewer PASS.
- 2026-11-05: db-data-layer shipped — SQL one object per file, db:apply (sha256 ledger), test:db 38 checks on PG 18 (PGlite locally, postgres:18 in CI), core/db wrappers (begin_request first, constant SQL only).
- 2026-11-05: audio-synth shipped — Web Audio cues (tick, whoosh, chime, celebrate) in both games, quiet = silent; full media pipeline still needs ffmpeg.
- 2026-11-05: brand-palette-mobile shipped — themes from the logo palette (no white), phone/tablet stage frames, overlays never cover games; db:ping tool (port 5432 reachable, waiting for .env).
- 2026-11-05: rich-text-katex shipped — formulas (KaTeX + mhchem, lazy, trust:false) in questions; JS budget gate on built chunks (192 KB/250).
- 2026-11-05: lesson-questions shipped — ask first, call after: question card full → corner (FLIP) → answer + explanation; awards carry the real question id.
- 2026-11-05: content-import shipped — CSV/xlsx import in a Worker (limits, zip-bomb guard, Vietnamese headers), question bank card with preview + template.
- 2026-11-05: game-radar-spotlight shipped — whole-class name grid, GSAP light sweep that locks on the decided student; shared confetti in engine-kit; compact judge bar.
- 2026-11-05: pwa-offline shipped — Workbox precache of the whole build, offline reload + games from cache (e2e), update chip (never reloads mid-lesson).
- 2026-11-05: turn-flow shipped — XState turn machine (timeouts, positive-only), judge bar + team scoreboard on stage, clicker judging, events in IndexedDB. Reviewers hit rate limit → self-reviewed; rerun pending.
- 2026-11-05: game-magic-wheel shipped — first game: decide first, GSAP cartoon spin (wind-up, squash, flapper, overshoot), name pop + confetti, reduced = instant; 33.8 KB gzip. Next: turn-flow.
- 2026-11-05: roster-editor shipped — paste a class list, even teams, class picker feeds games (StudentPublic only), JSON export/import; stage overflow < 391 px fixed. Next: game-magic-wheel (GSAP).
- 2026-11-05: storage-local shipped — class/event/question repos (memory + Dexie `classplay-data`, one contract suite), validated writes, versioned class backup (conflict-safe). Next: roster-editor.
- 2026-11-05: game-host shipped — registry (lazy chunk per game), one GameContext factory, mountGame (own root + AbortSignal, leak-free); settings changes never remount. Next: storage-local + roster.
- 2026-11-04: engine-core shipped — scope, one frame loop, quality governor (p95/quickselect), WAAPI motion + presets, SoA particles (2.8 KB). Next: game-host.
- 2026-11-04: single-page-classroom shipped — /lop-hoc one tab (setup + stage area, Trình chiếu = Fullscreen API); /console /stage redirect. Comments now Vietnamese (rule).
- 2026-11-04: host-shell shipped — `pnpm dev` opens ChapyVoca (/, /console, /stage), Stage follows Console (lang/theme/quiet) over BroadcastChannel,
  prefs in IndexedDB (Dexie), strict CSP, `pnpm security:scan-bundle` + build in `pnpm check`; shell 96 KB gzip. F0 done.
