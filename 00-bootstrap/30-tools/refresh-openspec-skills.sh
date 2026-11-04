#!/usr/bin/env bash
# Re-import OpenSpec's workflow skills into .rulesync/skills/ after upgrading @fission-ai/openspec.
# OpenSpec writes into tool folders; rulesync owns those folders, so we copy into the single source instead.
set -euo pipefail
TMP="$(mktemp -d)"; trap 'rm -rf "$TMP"' EXIT
cp -R openspec "$TMP/"
( cd "$TMP" && OPENSPEC_TELEMETRY=0 pnpm --dir "$OLDPWD" exec openspec init "$TMP" --tools claude --no-animation >/dev/null )
for d in "$TMP"/.claude/skills/openspec-*; do
  name="$(basename "$d")"; rm -rf ".rulesync/skills/$name"; cp -R "$d" ".rulesync/skills/$name"
  sed -i.bak -E '/^(allowed-tools|license|compatibility):/d' ".rulesync/skills/$name/SKILL.md" && rm -f ".rulesync/skills/$name/SKILL.md.bak"
  echo "refreshed $name"
done
pnpm agents:sync
