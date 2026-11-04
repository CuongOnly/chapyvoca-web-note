# ADR-0011 — Final blueprint review: name policy, strict CSP, teacher-time UX, phone-first remote

Status: Accepted (owner decision, final review) · Date: 2026-11-04 · Docs: 01-design/80-standards/70-UX-MOBILE.md · Spec: openspec/specs/data-exposure

## Context
The final audit (design, security, data cleanliness, agent setup) found 11 gaps: SEC-03 contradicted ADR-0004 on full names,
CSP allowed `unsafe-inline`, three ADRs still "Proposed", CI skipped DB and bundle checks, rules listed commands that do not exist yet,
old prompt/standard copies duplicated 80-standards, and features F11–F19 had no OpenSpec change. The owner also required
a teacher flow with almost no taps during class and a phone UI that works on every phone in current use.

## Decision
1. **Name policy (a)**: Stage gets `StudentPublic`; `displayName` = short name by default, full name when the class teacher enables it.
   Notes, score history and S1 never reach the Stage (SEC-03, spec data-exposure "Teacher shows full names").
2. **Strict CSP** (SEC-20): no `unsafe-inline`/`unsafe-eval`, `object-src 'none'`, `frame-ancestors 'none'`, `style-src 'self'`.
3. **Teacher time** UX-01…07: ≤ 1 required action per student turn, defaults + timeouts, presentation clicker drives the lesson,
   detailed assessment only in a skippable ≤ 30 s recap.
4. **Phone-first** MOB-01…12: 320–1024 px fluid, dvh with vh fallback, safe areas, targets ≥ 48 px (56 px in class), 200% text,
   landscape, wake lock, Zalo/Facebook in-app browsers; verified by `06-testing/50-devices/DEVICE-MATRIX.md` (D01–D12) in CI.
5. **Interim gates**: until `scaffold-monorepo` ships only `agents:check`, `spec:validate`, `docs:check`, `media:check`,
   `devices:prototype` exist; agents must not claim other gates passed.
6. ADR-0001/0002/0003/0007 accepted; 15 new OpenSpec changes cover F0–F19; CI adds `db`, `devices` jobs and `security:scan-bundle`.

## Consequences
+ One consistent rule set for Claude Code, Codex and Antigravity; every gap has an owner change.
+ Prototype `01-design/20-ui-ux/prototypes/phone-remote/` passes D01–D12 (14 viewports) with zero dependencies.
− Full names on the Stage are a teacher choice; the classroom screen is visible to the room (accepted, ADR-0004).
− Real-device checks in Zalo/Facebook in-app browsers stay manual (monthly) — emulation cannot cover their WebViews.
