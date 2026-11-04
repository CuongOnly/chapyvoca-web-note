# ADR-0003 — Agent workflow: one rule source, spec-first changes, hard gates

Status: Accepted (2026-11-04, final blueprint review) · Date: 2026-11-03 · Supersedes: skill location in ADR-0002 (`.claude/skills` → `.rulesync/skills`)

## Context
Three agents (Claude Code, Codex, Antigravity) work on the same repo. Failure modes seen in "vibe coding":
1. Each tool has its own config folder → rules drift apart; one tool forgets a security rule.
2. Agents re-read chat history / `git log` to rebuild context → tokens wasted, stale decisions revived.
3. Agents widen scope ("while I'm here…") → unrelated files change, bugs slip in.
4. Agents claim "done" without running checks; the same failed fix is retried in a later session.

All candidate repos were cloned and read on 2026-11-03 (license, last commit, install method, what leaves the machine).

## Decision — five layers, each answering one failure mode

| Layer | Tool (pinned) | Fixes | Where it lives |
|---|---|---|---|
| 1. One rule source | **rulesync** 38.0.0 (MIT) | Drift between tools | `.rulesync/` → generates `AGENTS.md`, `CLAUDE.md`, `.claude/`, `.agents/`, `.codex/`, `.antigravity/` |
| 2. Current truth instead of history | **OpenSpec** 1.14.3 (MIT) | Re-reading history; scope creep | `openspec/specs/` (what the system does now) · `openspec/changes/<id>/` (proposal, design, tasks with a "Files" list) · archive after merge |
| 3. Execution discipline | **obra/superpowers** skills @`2ce8aa1` (MIT): `systematic-debugging`, `test-driven-development`, `verification-before-completion`, `receiving-code-review` | "Done" without evidence; random debugging | `.rulesync/skills/` (via `00-bootstrap/30-tools/install-skills.sh`) |
| 4. Small curated memory | `00-bootstrap/STATE.md` (now) + **`00-bootstrap/LESSONS.md`** (failed approaches) | Repeating a failed fix | Git, human-reviewed |
| 5. Gates machines enforce | **lefthook** 2.2.2 (MIT) + GitHub Actions | Broken code / hand-edited configs / secrets reaching main | `lefthook.yml`, `.github/workflows/ci.yml` |

Permissions are part of layer 1: `.rulesync/permissions.jsonc` generates deny rules for `.env*`, `secrets/`, `data/real/`
in all three tools (Antigravity cannot express globs like `.env.*`; explicit paths are listed too).

## Candidates evaluated

| Repo | License · last commit | Verdict | Reason |
|---|---|---|---|
| dyoshikawa/rulesync | MIT · 2026-11-03 | **Adopt** | Generates rules, skills, subagents, permissions for claudecode, codexcli, antigravity-ide from one folder; has `--check` for CI. |
| intellectronica/ruler | MIT · 2026-10-27 | Alternative | Same idea, fewer features (no permissions/skills parity). Pick one only. |
| Fission-AI/OpenSpec | MIT · 2026-11-02 | **Adopt** | Lightweight, brownfield-friendly; skills for Claude, Codex, Antigravity; `validate --strict` for CI. |
| github/spec-kit | MIT · 2026-11-02 | Not now | Heavier greenfield flow (constitution → spec → plan → tasks); overlaps OpenSpec. |
| obra/superpowers | MIT · 2026-10-21 | **Adopt 4 skills** | Strong discipline skills. Skip its planning/brainstorming skills (overlap OpenSpec). |
| KbWen/agentic-os | MIT · 2026-10-31 · 186★ | Borrow ideas | Good phase gates, but installs its own CLAUDE/AGENTS/GEMINI + state folder → second rule system. Its hooks are bypassable with `--no-verify`; CI is the real gate. |
| riponcm/projectmem | MIT · 2026-11-01 · 656★ | Pilot later | Good "don't repeat failed fix" warning. But `pjm init` installs 3 git hooks + a background file watcher and turns commits into events; young (0.3.x). `LESSONS.md` covers the core need for now. |
| AVIDS2/memorix | Apache-2.0 · 2026-10-30 · 888★ | Not now | Local SQLite memory shared over MCP; outside Git → not reviewable, can drift from specs. |
| thedotmack/claude-mem | Apache-2.0 · ~108k★ | **Reject** | Auto-captures every tool call and compresses it with an AI provider (hosted observer by default) → project content leaves the machine. Conflicts with SECURITY-PRIVACY §5. |
| steveyegge/beads | MIT · 2026-11-03 | Not now | Agent issue tracker on Dolt; README's quick install is `curl | bash`. OpenSpec `tasks.md` is enough at this size. |
| eyaltoledano/claude-task-master | MIT + **Commons Clause** · 2026-04-23 | Reject | Not OSI-open; needs model API keys; overlaps OpenSpec. |
| mvschwarz/openrig | Apache-2.0 | Later | Team orchestration over tmux; revisit with ≥ 3 games and stable CI (ADR-0002). |

Star counts were only verifiable for some repos in this session; they are a popularity signal, not a fit signal.

## Consequences
+ Any of the three agents starts from the same rules, skills, subagents and deny-list; `pnpm agents:check` fails CI on hand edits.
+ Context per session = `AGENTS.md` + `STATE.md` + one change folder. No history reading.
+ "Files" list in `tasks.md` gives reviewers a scope fence to check the diff against.
− Two generated trees are committed (`.claude/`, `.agents/` …). Edit `.rulesync/` only.
− rulesync moves fast (38 → 43 in two weeks). Upgrade deliberately: bump, `pnpm agents:sync`, review diff.
− Known quirk: Codex and Antigravity both write `.agents/skills/` with different frontmatter handling; `00-bootstrap/30-tools/normalize-skills.mjs` strips `metadata:` so `--check` stays stable (LESSONS.md).

## Revisit when
Repo > ~50k LOC (add Serena symbol search), ≥ 3 agents run in parallel (OpenRig), or LESSONS.md > 80 lines (pilot projectmem).
