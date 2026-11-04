# ADR-0008 — One 8-step workflow for all agents, and a template-first code structure

Status: Accepted (owner decision) · Date: 2026-11-03 · Docs: WORKFLOW.md, STRUCTURE.md · Amends: ADR-0005/0006 (query layer)

## Context
Claude Code does all the work; requests may also be typed into Codex or Antigravity. Every tool must understand the same
next step, without re-reading history, and tokens must stay low without lowering quality.

## Decision
1. **Workflow** = skills `cp-do` → `cp-plan` → `cp-design` → `cp-test` → `cp-build` → `cp-verify` → `cp-review` → `cp-ship`,
   distributed by rulesync to all three tools. Results live in `openspec/changes/<id>/`; `tasks.md` "Phase log" is the hand-off.
   Size S/M/L decides which steps run and when the owner must approve.
2. **Structure** = packages with one job each (`schemas`, `domain`, `content`, `storage`, `engine-kit`, `ui`, `testing`, `api-client`),
   05-source/frontend/games/features/server modules built from `_template` folders by `pnpm new`. Every file starts with an
   `@purpose/@exports/@reuses/@change` header; `pnpm repo:map` prints them so agents never read whole folders.
3. **Reuse**: STRUCTURE.md §3 maps each need to one owning module; the third copy of similar code must be extracted.
4. **Query layer** (amends ADR-0005/0006): the server talks to PostgreSQL only through `api.*`/`report.*`, so Drizzle is dropped;
   `pg` plus hand-written typed wrappers in `05-source/backend/server/src/db/api.ts`.

## Consequences
+ Any tool can pick up any change at the next unchecked step; `/clear` between steps is safe.
+ Boilerplate is generated, tests come from spec scenarios, cheap subagents do mechanical work.
− More files up front (skeleton headers must be kept current; cp-design updates them).
− M/L requests take several turns by design; S requests stay short.
