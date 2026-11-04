---
targets: ["claudecode"]
description: "Claude Code specifics"
globs: ["**/*"]
---

# Claude Code specifics
- Use plan mode before changing `05-source/shared/contracts`, `05-source/shared/domain`, `openspec/specs/`, or any standard in `01-design/` (incl. `80-standards/`).
- Delegate mechanical work (tests, fixtures, i18n strings) to the `test-writer` subagent.
- `/clear` between unrelated changes. One session = one OpenSpec change.
- Any change touching login, sessions, passwords or roles: run the `security-reviewer` subagent before review.
- Review role: use the `security-reviewer` / `perf-reviewer` subagents; return findings with severity and file:line.
- Visual work: render it (Playwright screenshot at 1280×720 and 1920×1080) and look before reporting done.
