## Why
Owner (2026-11-09): Google sign-in still fails on localhost.

## What Changes
- The /api/auth/* relay copied only set-cookie and content-type. The OAuth callback's 302 therefore lost its Location header, and the browser was left on an empty page after choosing a Google account.
- The relay now forwards Location. Better Auth has already checked the target against trustedOrigins.
- /ca-nhan shows the Better Auth error code when Google sign-in fails (?loi=google&error=...).
- New full-flow test: Google's token server is faked; covers sign-in, second sign-in, and a teacher email being refused.
