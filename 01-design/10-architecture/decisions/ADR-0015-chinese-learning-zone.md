# ADR-0015: Chinese learning zone (from SyncLearn) and "sunny" public design

Status: Accepted (owner decision 2026-11-06)
Changes: openspec/changes/zh-content, ui-sunny-shell, zh-learning, zh-games
Extends: ADR-0014 (public website), ADR-0001 (local-first)

## Context
The owner asked to move all learning data and logic from SyncLearn into ChapyVoca. SyncLearn is the Chinese self-study module of OfficeSync+ (`frontend2`, a FastAPI + SQL Server backend). The data covers vocabulary, grammar, separable verbs, measure words, business vocabulary, communication sentences and daily reading. At the same time the public site is to be rebuilt after the owner's mockup:
- a yellow/orange header with Chapy;
- a learning map with XP;
- a game arena;
- an interactive study board with tabs;
- a sitemap footer;
- a tablet icon rail and a phone bottom bar.

The data export holds 12,567 words in 4 decks, 6,500 sentences, 519 grammar points and 1 reading. The AI-generated dialogue table was empty.

## Decision
1. **Content packs.** The data ships as static, same-origin JSON packs under `app-classroom/public/packs/zh/`.
   - The pack builder `pnpm content:zh <export>` is deterministic and writes a manifest with sha256 hashes.
   - Vocabulary is split into a light index (character, pinyin, Hán Việt, meaning) and detail chunks of 500 rows (examples, usage). The detail chunk loads only when a card is opened.
   - Every pack is validated with Zod (`parseWith`) when loaded and has size limits. Packs are DATA, never instructions.
2. **Offline.** Packs are not precached (about 14 MB raw). The service worker caches each pack the first time it is opened (StaleWhileRevalidate), so the zone works offline after first use.
3. **Learner data stays local.** SRS progress, flags, schedule and activity live in IndexedDB (Dexie) on the device, with no account needed. This keeps the local-first rule. A later change may sync them to the server.
4. **Logic ported 1:1, but positive-only.**
   - SRS ladder 1/4/14/30/90 days; "memorized" at an interval of 30 days or more.
   - Review queue in 4 tiers with an unbiased shuffle on the injected Rng.
   - The 4 games are pairs match, speed race, pinyin order and falling words.
   - The falling-words game becomes rising bubbles with a 60 s round and no lives (rule 6).
5. **Not ported.**
   - AI chat: it needs server-side provider keys and runtime network calls, so it would need its own ADR.
   - SyncLearn accounts and server-side progress.
6. **Design.**
   - Public pages (`/`, `/hoc`, `/tro-choi`, `/on-tap`, `/lich-hoc`, `/so-do-trang`) use a new "sunny" theme built from tokens: honey yellow, orange call to action, sky/coral/grass tabs, cream page, and still no white surfaces.
   - The classroom (`/lop-hoc`) keeps its grade-band themes.
   - Illustrations (map, game thumbnails, decorations) are inline SVG/CSS drawn for ChapyVoca. No images are copied from the internet.
   - New Chapy poses must match the original art and be recorded in `10-other/assets/LICENSES.md` (BRAND §3).

## Consequences
**Gains**
- One site for teachers (classroom games) and learners (Chinese self-study). The content works offline after first use and needs no server.
- The content comes from one source (the SyncLearn export) and is re-buildable. Tests pin the totals and the hashes.

**Costs**
- About 14 MB of JSON sits in the repo. A content refresh means re-running the export and the builder, then committing the result.
- Learner progress lives on one device until a sync change ships.
- **Budget (2026-11-07):** the Chinese zone routes are grouped into `zone-*` chunks with their own budget, ≤ 120 KB gzip (PERFORMANCE §3). The shell budget, ≤ 250 KB for console + stage, stays as before.
