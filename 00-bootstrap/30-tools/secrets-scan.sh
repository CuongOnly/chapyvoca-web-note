#!/bin/sh
# @purpose Pre-commit secret scan (called by lefthook). Fails the commit on findings; skips with a note when gitleaks is absent.
if command -v gitleaks >/dev/null 2>&1; then
  exec gitleaks protect --staged --redact --no-banner
fi
echo "gitleaks not installed - CI will scan"
