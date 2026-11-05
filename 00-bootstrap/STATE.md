# STATE — keep <= 60 lines. Humans review; agents append <= 3 lines per task.

## Now
- Phase 0: device survey + perf spike (see PERFORMANCE.md §1). Target `low` device: <TBD>.

## Decided (see 01-design/10-architecture/decisions/)
- ADR-0014 (accepted): public landing at / + single-page classroom app /lop-hoc with full-screen presentation; no separate Stage window.
- ADR-0013 (proposed): platform_admin console (whole website), DB translation catalog (code + admin content), ExcelJS on server; Fastify kept.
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
- Slice A done (wheel + roster + turns). Next: rerun reviewers on turn-flow, ui-stage-components, content-import, engine-audio, PWA; testing-kit; admin + translation manager after server (ADR-0013).
0. OpenSpec change `db-data-layer` (phase 3, ready): SQL drafts + 15 checks already green on PostgreSQL 16.
3. content: Excel/CSV importer with hostile fixtures.

## Open risks
- Target hardware unknown (smart-board OS/browser/RAM).
- Legal review (smaller scope after ADR-0004): basic duties for roster data + account/consent flow (Law 91/2025/QH15, Decree 356/2025/ND-CP).
- Excel parser choice (SheetJS CDN build vs alternative) not decided.

## Log (newest first; <= 3 lines each)
- 2026-11-05: turn-flow shipped — XState turn machine (timeouts, positive-only), judge bar + team scoreboard on stage, clicker judging, events in IndexedDB. Reviewers hit rate limit → self-reviewed; rerun pending.
- 2026-11-05: game-magic-wheel shipped — first game: decide first, GSAP cartoon spin (wind-up, squash, flapper, overshoot), name pop + confetti, reduced = instant; 33.8 KB gzip. Next: turn-flow.
- 2026-11-05: roster-editor shipped — paste a class list, even teams, class picker feeds games (StudentPublic only), JSON export/import; stage overflow < 391 px fixed. Next: game-magic-wheel (GSAP).
- 2026-11-05: storage-local shipped — class/event/question repos (memory + Dexie `classplay-data`, one contract suite), validated writes, versioned class backup (conflict-safe). Next: roster-editor.
- 2026-11-05: game-host shipped — registry (lazy chunk per game), one GameContext factory, mountGame (own root + AbortSignal, leak-free); settings changes never remount. Next: storage-local + roster.
- 2026-11-04: engine-core shipped — scope, one frame loop, quality governor (p95/quickselect), WAAPI motion + presets, SoA particles (2.8 KB). Next: game-host.
- 2026-11-04: single-page-classroom shipped — /lop-hoc one tab (setup + stage area, Trình chiếu = Fullscreen API); /console /stage redirect. Comments now Vietnamese (rule).
- 2026-11-04: host-shell shipped — `pnpm dev` opens ChapyVoca (/, /console, /stage), Stage follows Console (lang/theme/quiet) over BroadcastChannel,
  prefs in IndexedDB (Dexie), strict CSP, `pnpm security:scan-bundle` + build in `pnpm check`; shell 96 KB gzip. F0 done.
- 2026-11-04: scaffold-monorepo shipped — 13 packages, `pnpm check`, CI audit, `repo:map|new|impact` (accepted LOWs in archive tasks.md).
- 2026-11-04: brand ChapyVoca — owner logo + mascot background-cut, icons (48-multiple, maskable, apple), og-image, WebP exports,
  BRAND.md, ADR-0012, change brand-chapyvoca (head/manifest/robots drafts), phone-remote rebranded.
- 2026-11-04: final review v11 — 11 audit gaps fixed, ADR-0011, 70-UX-MOBILE (UX/MOB), DEVICE-MATRIX D01–D12, phone-remote prototype
  (14 viewports green via `pnpm devices:prototype`), features F11–F19 + 15 OpenSpec changes, CI db/devices/scan-bundle jobs.
- 2026-11-04: 01-design/80-standards (6 files, ~70 rule IDs), spec data-exposure, 19 new skeletons (ALG/SEC), @standards on 131 headers,
  rule 15, skills cite rule IDs, ESLint + .sqlfluff drafts in scaffold-monorepo/draft, ADR-0010.
- 2026-11-04: domains 02-backend…10-other + parent READMEs; API split per action (contracts, api-client, server modules, DB per-object files);
  08-features map, 09-docs/INDEX.md (pnpm docs:index), API-CATALOG/ERROR-CODES/EVENT-CATALOG, GITHUB-REFERENCES, ADR-0009, rule 14.
- 2026-11-03: skeleton tree (05-source/shared/schemas…testing, 05-source/frontend/games/_template+magic-wheel, 05-source/frontend/app-classroom, 05-source/backend/server) with file headers, per-package AGENTS.md;
  01-design/10-architecture/STRUCTURE.md, 00-bootstrap/20-workflow/WORKFLOW.md, skills cp-do…cp-ship, ADR-0008. Root configs parked in scaffold-monorepo/draft (no code yet).
- 2026-11-03: ADR-0007, 01-design/20-ui-ux/AUDIO.md, 00-bootstrap/30-tools/media/ (zzfx-to-wav, build-media, budgets), change engine-audio (AudioManager 16/16 Chromium checks).
  Rule 13 added. Pipeline tested with synthetic SFX/music/voice/video; oversized video correctly rejected.
