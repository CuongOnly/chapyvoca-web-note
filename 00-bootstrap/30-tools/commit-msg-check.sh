#!/bin/sh
# @purpose Reject commit messages that are not Conventional Commits (called by lefthook commit-msg).
pattern='^(feat|fix|docs|style|refactor|perf|test|build|ci|chore|revert)(\([a-z0-9-]+\))?!?: .{3,}'
if ! head -1 "$1" | grep -qE "$pattern"; then
  echo "Use Conventional Commits, e.g. feat(domain): add cycle mode"
  exit 1
fi
