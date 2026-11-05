# ADR-0014 — Public website + single-page classroom app (no separate Stage window)

Status: Accepted (owner decision 2026-11-04) · Changes: openspec/changes/add-public-landing, openspec/changes/single-page-classroom ·
Supersedes: the two-window Console/Stage model in ARCHITECTURE §3–5 and host-shell (Stage stays only as an in-page "presentation mode").

## Context
host-shell shipped a Console window and a separate Stage window (projector) synced over BroadcastChannel. The owner does not want
a separate "màn chiếu"; they want (1) a public website that introduces ChapyVoca and (2) one web page where the teacher does
everything — pick class and game, play, and switch to full screen when showing it on the TV/projector.

## Decision
1. **Public landing at `/`** (vi default, en): hero with Chapy, how it works in 3 steps, games, grade bands, fairness/offline/privacy
   promises, FAQ, call to action "Vào lớp học". Static-first: real HTML content in the built page for Google (title, description,
   JSON-LD), no runtime network calls, Lighthouse ≥ 95 on performance/accessibility/SEO.
2. **Single-page classroom app at `/lop-hoc`** (alias `/app`): one React page with a setup panel (class, game, options) and a
   game area in the same tab. **Presentation mode** = Fullscreen API on the game area + controls collapsed to a slim bar
   (keyboard/clicker shortcuts keep working, UX-03). Leaving full screen returns to the panel; state is never lost.
3. `/stage` and the Console⇄Stage BroadcastChannel are retired from the UI. `engine-kit/bridge/stage-channel.ts` stays only as the
   typed, validated channel for the optional phone remote (F19) — not used by the main flow.
4. Games still mount into a container element (GamePlugin contract unchanged): the container is the in-page game area.
5. Admin stays a separate app (ADR-0013).

## Consequences
+ Teachers use one tab; no window dragging to the projector; works on a single laptop + TV, smart boards and tablets.
+ Landing page brings visitors from Google/Zalo/Facebook shares (brand head from ADR-0012 now has real content behind it).
− The teacher's controls share the screen with the class view: presentation mode must hide anything private (names list, scores
  detail) — only StudentPublic is ever rendered in the game area (SEC-03 still applies).
− host-shell's Stage page, stage-sync e2e and two-window wording in ARCHITECTURE/BRAND must be updated by single-page-classroom.
