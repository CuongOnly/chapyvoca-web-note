# LESSONS — approaches that FAILED (read before debugging). Max 80 lines; humans prune quarterly.
# Format: date · area · what was tried · why it failed · what works instead

- 2026-11-03 · agent config · Copied OpenSpec skills verbatim into `.rulesync/skills/` · Codex drops `metadata:` frontmatter, Antigravity keeps it, both write `.agents/skills/` → `rulesync generate --check` always fails · run `pnpm agents:sync` (normalize-skills.mjs strips `metadata:` first).
- 2026-11-03 · agent config · Let `openspec init` write into `.claude/` and `.agents/` directly · rulesync owns those folders and deletes unmanaged files · import into `.rulesync/skills/` with `pnpm spec:refresh-skills`.
- 2026-11-03 · permissions · `".env.*": "deny"` for Antigravity · Antigravity accepts only plain paths or `dir/**`, so the glob is silently not enforced · also list `.env.local`, `.env.production` explicitly.
- 2026-11-03 · database · Revoked PUBLIC EXECUTE on `app.current_school()` used in RLS policies · views/definer functions then fail with "permission denied for function current_school", because policy expressions are permission-checked as the querying role · grant EXECUTE on the two read-only context helpers to the app role.
- 2026-11-03 · audio tests · Read `GainNode.gain.value` on an idle bus after an automation change · Chrome only advances AudioParam values for nodes that are rendering, so the test saw the old level · keep a source playing on that bus while measuring.
- 2026-11-03 · audio · Imported ZzFX into the browser bundle · the module creates its own AudioContext on import (second context, autoplay warnings) · render ZzFX to WAV at author time (`pnpm media:zzfx`).
