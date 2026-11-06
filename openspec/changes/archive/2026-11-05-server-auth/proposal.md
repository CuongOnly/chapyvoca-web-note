## Why
Accounts are the high-security data (S1); they must use a vetted library with MFA and rate limits.

## What Changes
- Better Auth (Argon2id, TOTP, recovery codes), teacher-managed student PINs, rate limits, sign-in feature.

## Out of scope
Anything not listed above; see the phase file for later work.

## Impact
- Phase: B2 (02-backend / 03-frontend / 04-database phase folders).
- Standards: see each file's `@standards` header.
