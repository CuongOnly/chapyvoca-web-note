# STATE — keep <= 60 lines. Humans review; agents append <= 3 lines per task.

## Now
- Phase 0: device survey + perf spike (see PERFORMANCE.md §1). Target `low` device: <TBD>.
- 2026-11-10: Public landing SEO now uses the canonical `chapyvoca.io.vn` metadata and a homepage-only sitemap.
- 2026-11-10: Vercel serves classroom `dist`, proxies `/api/*` to Render, and redirects `www` to the OAuth canonical host.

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
- Next: home-board mini pack, VirtualList, Hex Conquest, learner data sync (later ADR), AI chat (needs ADR); owner runs pnpm db:setup-env + pnpm admin:bootstrap (DB schema already applied on 127.0.0.1/ChapySync, PG 18.6) → more games (Hex Conquest next) → ui-stage-components, testing-kit; rerun reviewers; ui-stage-components (rest); engine-audio media pipeline (needs ffmpeg).
3. content: Excel/CSV importer with hostile fixtures.

## Open risks
- Recovery codes: spec says hashed, Better Auth stores them encrypted — owner to choose (a) own hashed flow (b) ADR exception (c) disable, admin re-issues enrollment code (recommended).
- Target hardware unknown (smart-board OS/browser/RAM).
- Legal review (smaller scope after ADR-0004): basic duties for roster data + account/consent flow (Law 91/2025/QH15, Decree 356/2025/ND-CP).
- Excel parser: read-excel-file chosen by owner (2026-11-05); zip sizes are declared, Worker timeout bounds abuse.

## Log (newest first; <= 3 lines each)
- 2026-11-30: retire-classroom — lớp học (giáo viên), điều khiển điện thoại, Google Drive đóng; /lop-hoc, /remote… → /tro-choi; site chỉ còn học + trò chơi cho người học. Shell 249.6 → 171.8 KB. Máy chủ/DB/gói trò chơi lớp học còn nguyên (chưa xoá tận gốc).
- 2026-11-30: two GitHub repos — dev `chapyvoca-web-note` (origin), deploy `ChapyVoca` runtime-only via make-release.mjs. Shipped: unlock gate fix, kept levels, sign-in snapshot, PWA auto-update, translate hints, plan discounts admin, m1 62.300 ₫ (V0011–V0013 applied on Neon).
- 2026-11-21: configure-level-progression-gate shipped — admin settings `learning.progressGateEnabled` + `learning.requireLevelOnSignup` + `learning.unlockPercent`; onboarding forces current HSK level; choosing HSK 3 unlocks HSK 1–4 (HSK 5+ gated by 70% HSK 4); paywall hidden while locked by progress. Shell 249.1/250; security PASS.
- 2026-11-15: add-practice-progression shipped — Luyện dịch now goes easy → hard per level (cleaned practice packs: 6 478 sentences, 19 302 examples; short → long, then fewer unlearned chars), continues where the learner stopped, level done → next level; admin settings: order, session size, max chars. `pnpm content:zh-practice`. Shell 249.6/250.
- 2026-11-15: harden-billing shipped — DB role classplay_billing is the only one that can record payments; every SePay webhook is re-read from the SePay API and recorded from SePay's data (leaked key cannot forge/swap); optional SePay IP list; security PASS. Owner: db:apply --roles, db:setup-env --billing, BILLING_DATABASE_URL + SEPAY_API_TOKEN on Render.
- 2026-11-15: billing-core shipped (1/4 of add-paywall, ADR-0019) — plans/orders/bank transactions/access periods in DB (integer VND, VN calendar months, stacking without drift, idempotent by SePay id), SePay webhook with Apikey gate; security PASS after fixing a query-string bypass. Owner: pnpm db:apply + SEPAY_WEBHOOK_KEY on Render. Next: admin Thanh toán page, checkout, content gate.
- 2026-11-15: fix-gates-word-sync shipped — full audit (check, devices, db, conformance, docs, media, spec, agents); media:check no longer crashes without media; public word list sends ETag → 304 when unchanged (cached sorted response, fetch-first client); question-bank save no longer flashes "0 câu" (flaky e2e root cause). add-paywall plan waiting for owner approval.
- 2026-11-15: add-dictionary-excel shipped (2/3 of add-admin-zh-content) — dictionary Excel export (saved / filtered gaps) + import with preview → api.apply_word_import; shared safe xlsx reader; admin word cap 30 000 (keyset reads); security PASS. Owner: pnpm db:apply. Next: content editor (+ versioned word sync), paywall, SEO.
- 2026-11-14: add-dictionary-gaps shipped (1/3 of add-admin-zh-content) — admin Từ điển › "Từ còn thiếu": 22 875 words/chars from sentences missing in the lookup dictionary, pinyin + Hán Việt prefilled, filter by missing field, Fill → form → save; `pnpm content:zh-gaps`. Also: full-width site, study board full-width row < 1680 px, Luyện dịch in main nav. Next: dictionary Excel, content editor, paywall (owner prices given).
- 2026-11-14: add-practice-translate shipped (4/4 of Practice zone, owner priority) — /luyen-dich: VI → ZH by typing (per-char diff), tiles (phrases from authored pinyin), speaking (green/orange tone hint/red), timer, repeats "lần k/N", settings dialog (prefs); own chunk zone-practice; hsk3 strings moved out of the shell (249.1/250); security + perf PASS. Next: settings drawer (tabs 1–3), memorize.
- 2026-11-14: add-practice-examples shipped (1/4 of Practice zone) — 22 420 examples pre-split into 41 `vocab-*-eN.json` packs, O(1) lookup by word, `pnpm content:zh-examples`; voices = free browser voices by name (Edge Neural), Simplified only; security + perf PASS. Shell 249.9/250: move zone i18n out before the settings drawer.
- 2026-11-14: add-support-rating shipped — 👍/👎 on Chapy/helper answers, admin inbox: helpful %, "Cần xem lại" filter (👎 without a helper reply), rating badges; security PASS. Owner: pnpm db:apply (V0004). Shell JS 249.7/250 — move zone i18n out of the shell next.
- 2026-11-14: add-admin-activity shipped — admin tab "Người dùng & phiên": online now, sign-ups today/7d, registered users (masked email), sign-in/out history with duration; Better Auth hooks → app.session_log (SQL-verified, no IP/token), learner presence every 2 min; security PASS. Owner: pnpm db:apply. Follow-up: log retention purge.
- 2026-11-14: fix-ui-restore shipped — restored 259 CSS blocks dropped by the Gemini redesign (illustrations, map, game thumbnails), removed clashing game CSS, trusted Google linking off.
- 2026-11-14: redesign-2026-bento-ui shipped — "Neo-Lantern Holo-Bento 2026" redesign (`SpotlightCard`, `NumberTicker`, `DailyCommandDeck` with 3D Word-of-the-Day flip & SVG XP ring, Calligraphy Watermark Bento cards, 3D Flashcard stack, 3D Hologram Podium, 1-tap Chapy prompt chips); security PASS, perf PASS.
- 2026-11-13: modernize-google-account-ui + add-google-account-linking shipped — `pnpm auth:check` CLI, learner Google account linking + `googleLinked` + `googleImage` (`https://*.googleusercontent.com` default avatar in header learner capsule & `/ca-nhan`), switch Google account (`switchGoogleAccount`) & sign out; security PASS, perf PASS.
- 2026-11-13: add-selection-gloss shipped — select text in dialogues/practice to see the lesson's own pinyin (aligned per character) + dictionary words + authored translation, no machine translation; audit: 223/6,509 source pinyin errors, dictionary covers 65.8% (09-docs/content/zh-pinyin-audit.md).
- 2026-11-09: add-chapy-assistant shipped (ADR-0018) — "Hỏi Chapy" (Gemini via fetch, key only in env/header) grounded on our packs + admin help articles with source links, per-account threads, human handoff; admin inbox (Messenger style), help articles, assistant settings; security PASS, perf HIGH fixed. Owner: db:apply, GEMINI_API_KEY in .env.
- 2026-11-09: add-careers shipped — /nghe-nghiep (12 careers, static Zod packs, 1 sample lesson: vocab/phrases/dialogue/quiz), entry in Góc học tập; owner fills data. Roadmap from himichinese.com: lộ trình, luyện viết, luyện gõ, skills block, notifications.
- 2026-11-09: add-learner-league shipped (parts 3+4) — XP saved to the learner account (idempotent, 3000/day cap, range-read sync), finished topic sections (+20 XP once), public positive-only league /thi-dua (week/all, level/persona filters, podium, my rank); security BLOCK + perf HIGH → fixed → PASS. Owner: pnpm db:apply.
- 2026-11-09: add-google-sign-in shipped (ADR-0017, part 2/4) — learners sign up with Google (role learner, V0003), onboarding profile (name, HSK level, persona, goal), /ca-nhan, board opens at chosen level; Google sessions/links refused for teacher/admin; security BLOCK → fixed → PASS. Owner: pnpm db:apply.
- 2026-11-09: add-hsk-topic-groups shipped (part 1/4 of add-zh-learner-league) — 8 topic groups over 273 sentence topics with progress cards, HSK 3.0 note per level; perf PASS.
- 2026-11-07: zh-games-plus shipped — game 5 "Nghe chọn chữ", games pick weak words via SRS and record every answer, lexicon parsed in a Worker, separate zone JS budget (shell 233/250, zone 15/120); security PASS, perf Mediums fixed.
- 2026-11-07: zh-learning-plus shipped (ADR-0016) — speaking practice with tone-level correction (pinyin-pro), word lookup in sentences, admin Chinese dictionary, review for sentences/grammar, corner progress; security PASS, perf BLOCK → PASS.
- 2026-11-07: testing-kit shipped (shared conformance for every game, leak watch) + attendance (absent never drawn) + 60 superseded skeletons removed. Owner: focus on Chinese zone, classroom secondary.
- 2026-11-07: site-polish — tactile "candy" buttons (hover lift, press sink, spring), Chơi ngay rounded 14 px, steps number inline, wider header, meadow footer.
- 2026-11-06: home layout follows the owner mockup — two columns from 900 px (map + compact game row left, study board right), container queries per block.
