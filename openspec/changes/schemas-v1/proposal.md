## Why
Every boundary needs one Zod shape shared by importer, client and server, or the three drift apart.

## What Changes
- Zod schemas for questions (6 kinds), roster rows, events, and one `*.contract.ts` per API action.

## Out of scope
Anything not listed above; see the phase file for later work.

## Impact
- Phase: F1 (02-backend / 03-frontend / 04-database phase folders).
- Standards: see each file's `@standards` header.
