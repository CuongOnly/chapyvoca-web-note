## Why
Teachers bring rosters and questions as Excel/CSV; parsing untrusted files is the riskiest input path.

## What Changes
- One import pipeline (read→sanitize→validate→Result) in a Worker, roster and question importers, hostile fixtures.

## Out of scope
Anything not listed above; see the phase file for later work.

## Impact
- Phase: F3 (02-backend / 03-frontend / 04-database phase folders).
- Standards: see each file's `@standards` header.
