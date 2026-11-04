#!/usr/bin/env bash
# Install the agent skills approved in ADR-0002/ADR-0003 into .rulesync/skills/ (the single source), at pinned commits.
# Then `pnpm agents:sync` distributes them to Claude Code (.claude/skills), Codex and Antigravity (.agents/skills).
# Usage: 00-bootstrap/30-tools/install-skills.sh            (run from repo root; needs git)
# Upgrading a pin: change the SHA, re-run, and review `git diff .rulesync/skills` before committing.
set -euo pipefail

DEST=".rulesync/skills"
TMP="$(mktemp -d)"
trap 'rm -rf "$TMP"' EXIT

# repo  sha  skills-dir-inside-repo  skill names...
SOURCES=(
  "emilkowalski/skills|f1090bec277140d02ed202440185ad9d02ac1490|skills|emil-design-eng animate review-animations animation-performance improve-animations find-animation-opportunities remove-animations animation-vocabulary"
  "greensock/gsap-skills|aed9cfd3277740755f6bfc1155c7aa645403b760|skills|gsap-core gsap-timeline gsap-performance gsap-utils gsap-plugins gsap-react"
  "diffusionstudio/lottie|3c72912fad543897f90045ed4d355813837927fc|skills|text-to-lottie"
  "obra/superpowers|2ce8aa15d05bd57213e6f746f953aafb7ded7a8b|skills|systematic-debugging test-driven-development verification-before-completion receiving-code-review"
)

# Video authoring skill is ~4 MB (style galleries): opt-in, author machines only. INCLUDE_VIDEO=1 pnpm agents:skills
[ "${INCLUDE_VIDEO:-0}" = "1" ] && SOURCES+=("cth9191/animate|7e5eb56feb2dd573f890e1b7b34748af43d58263|plugins/animate/skills|animate")

mkdir -p "$DEST"
for entry in "${SOURCES[@]}"; do
  IFS='|' read -r repo sha dir names <<<"$entry"
  work="$TMP/${repo//\//_}"
  git init -q "$work"
  git -C "$work" fetch -q --depth 1 "https://github.com/$repo.git" "$sha"
  git -C "$work" checkout -q FETCH_HEAD
  for name in $names; do
    src="$work/$dir/$name"
    [ -f "$src/SKILL.md" ] || { echo "missing $repo:$dir/$name" >&2; exit 1; }
    # Name collision: Emil's `animate` vs cth9191 `animate` -> prefix the video one.
    target="$name"; [ "$repo" = "cth9191/animate" ] && target="animate-video"
    rm -rf "${DEST:?}/$target"
    cp -R "$src" "$DEST/$target"
    [ "$target" != "$name" ] && sed -i.bak "s/^name: *$name *\$/name: $target/" "$DEST/$target/SKILL.md" && rm -f "$DEST/$target/SKILL.md.bak"
    printf '%s@%s:%s/%s\n' "$repo" "$sha" "$dir" "$name" > "$DEST/$target/.source"
    echo "installed $target  <- $repo@${sha:0:7}"
  done
done

echo "Done. Next: pnpm agents:sync. Review: git status $DEST && grep -rnE 'curl[^|]*\\|\\s*sh' $DEST || true"
