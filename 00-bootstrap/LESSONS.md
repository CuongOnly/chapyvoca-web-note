# LESSONS — approaches that FAILED (read before debugging). Max 80 lines; humans prune quarterly.
# Format: date · area · what was tried · why it failed · what works instead

- 2026-11-03 · agent config · Copied OpenSpec skills verbatim into `.rulesync/skills/` · Codex drops `metadata:` frontmatter, Antigravity keeps it, both write `.agents/skills/` → `rulesync generate --check` always fails · run `pnpm agents:sync` (normalize-skills.mjs strips `metadata:` first).
- 2026-11-03 · agent config · Let `openspec init` write into `.claude/` and `.agents/` directly · rulesync owns those folders and deletes unmanaged files · import into `.rulesync/skills/` with `pnpm spec:refresh-skills`.
- 2026-11-03 · permissions · `".env.*": "deny"` for Antigravity · Antigravity accepts only plain paths or `dir/**`, so the glob is silently not enforced · also list `.env.local`, `.env.production` explicitly.
- 2026-11-03 · database · Revoked PUBLIC EXECUTE on `app.current_school()` used in RLS policies · views/definer functions then fail with "permission denied for function current_school", because policy expressions are permission-checked as the querying role · grant EXECUTE on the two read-only context helpers to the app role.
- 2026-11-03 · audio tests · Read `GainNode.gain.value` on an idle bus after an automation change · Chrome only advances AudioParam values for nodes that are rendering, so the test saw the old level · keep a source playing on that bus while measuring.
- 2026-11-03 · audio · Imported ZzFX into the browser bundle · the module creates its own AudioContext on import (second context, autoplay warnings) · render ZzFX to WAV at author time (`pnpm media:zzfx`).
- 2026-11-04 · lefthook on Windows · Inline `run:` scripts with `{ …; }` groups or regex `{3,}` · lefthook treats `{…}` as templates → "unexpected end of file" · put logic in a .sh file and call `sh file.sh {1}`.
- 2026-11-04 · hooks · `A && pnpm check || echo skipped` as a gate · `|| echo` swallows the failure so the hook never blocks · use `if …; then …; else echo …; fi` or call the gate directly.
- 2026-11-04 · editing via Python heredoc · Wrote JS regex/"\n" through non-raw Python strings · escapes became real newlines/backspaces · use the Edit tool or `String.raw` in node for code with backslashes.
- 2026-11-04 · Windows clones · Tests matched "\n  job:\n" in YAML · git autocrlf checked out CRLF · `.gitattributes` `* text=auto eol=lf` + normalise `\r\n` in text-parsing tests.
- 2026-11-04 · React shell state · `update()` merged a patch into the render-time `state` and saved it immediately · rapid taps used a stale closure and the reload raced the IndexedDB commit · use functional `setState(prev => …)` and persist in an effect; e2e waits until IndexedDB holds the value.
- 2026-11-04 · reduced motion · Read `prefersReducedMotion()` once at boot · the OS switch mid-lesson never reached the app · subscribe to `matchMedia(...).addEventListener("change")` AND gate CSS animations with `@media (prefers-reduced-motion: no-preference)`.
- 2026-11-04 · TypeScript 6 · Side-effect `import "x.css"` → TS2882 · add `"types": ["vite/client"]` in the app tsconfig.
