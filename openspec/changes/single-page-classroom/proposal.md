## Why
The owner wants one page where the teacher does everything — no separate projector window (ADR-0014).

## What Changes
- Route `/lop-hoc` (alias `/app`, old `/console` redirects): setup panel (language, grade band, class, game, quiet) + in-page game area.
- Presentation mode: Fullscreen API on the game area; slim control bar; clicker/keyboard keys (Next/Back/F/Esc); exit keeps state.
- Retire `/stage` route and Console⇄Stage sync from the UI; update host-shell tests/docs (ARCHITECTURE, BRAND §3 wording).

## Options
1. **In-page game area + Fullscreen API (chosen)** — one tab, works on laptop+TV, smart boards, tablets; no window management.
2. Keep two windows — rejected by the owner.
3. Picture-in-Picture window — limited browser support and cannot host interactive DOM games.

## Out of scope
Games themselves (game-magic-wheel), turn flow (turn-flow), class data (storage-local / content-import) — this change builds the page frame.

## Impact
- app-classroom routes/shell; e2e tests; docs. Size: M.
