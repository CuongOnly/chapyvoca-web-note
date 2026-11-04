# ADR-0001 — Foundations: local-first PWA, plugin games, typed questions, event log

Status: Accepted (2026-11-04, final blueprint review) · Date: 2026-11-02

## Context
Teachers run games on a single classroom screen (often an old interactive board, unreliable Wi-Fi).
Student data is children's data. Heavy animation is the main technical risk. Multiple AI agents will write code.

## Decision
1. PWA, offline-first, IndexedDB (Dexie). No server in phase 1.
2. Outcomes (who is called, which question) are decided in `domain` with injected Rng/Clock, logged, then animated.
3. Games are lazy-loaded plugins behind `GamePlugin` (05-source/shared/contracts). Games declare `requiresKinds`.
4. Questions are typed (`mcq|short|truefalse|pairs|sorting|ordering`), not one flat shape.
5. Append-only event log is the source of truth; history/points/reports are derived views.
6. Two windows: /console (teacher) and /stage (projector) over BroadcastChannel.
7. Render tiers: DOM/GSAP by default; Phaser 4 only for crowded canvas scenes; static fallback for `low`.

## Alternatives considered
- Server-decided draws: unnecessary for phase 1, adds latency and a data-protection surface.
- One flat question schema: breaks matching/sorting games.
- Electron/Tauri first: heavier distribution; revisit if PWA is blocked on target boards.
- Unity/Godot WebGL: large payloads, poor fit for text-heavy, Vietnamese-diacritic UI.

## Consequences
+ Works offline; student data stays on device; testable domain; cheap for AI agents to extend.
- Multi-device and reporting need a sync layer later (event log makes this tractable).
- Need disciplined contract versioning and a conformance suite.

## Revisit when
Target-device survey contradicts assumptions, or phase 3 requires server authority.
