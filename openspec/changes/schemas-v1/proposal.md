## Why
Every boundary (Excel import, IndexedDB rows, BroadcastChannel, later HTTP) needs one Zod shape shared by importer, client
and server, or they drift apart and hostile input slips through (TS-03).

## What Changes
- `schemas/src`: `result.ts` (shared Result, 3rd use → extracted here), `ids.ts` (branded id parsers), `parse.ts` (safe parse →
  Result with `error.validation` + issue paths; rejects `__proto__`/`constructor`/`prototype` keys and oversize input),
  `question.schema.ts` (6 kinds + cross-field rules), `roster.schema.ts`, `event.schema.ts` (envelope + payload per EVENT-CATALOG).
- Compile-time check that parsed types equal the frozen `contracts` types.

## Options
1. **Zod 4 strict objects + refinements, typed against contracts (chosen)** — stack choice, one schema per shape, errors map to i18n keys.
2. Hand-written guards (like stage-channel today) — no dependency, but every rule is re-implemented per boundary.
3. JSON Schema + Ajv — good for HTTP docs, but a second schema language next to TS types.

## Out of scope
- The 11 HTTP `*.contract.ts` files → change `server-core` (phase 3); they stay skeletons.
- Excel parsing (content-import), answer normalisation (domain-core).

## Impact
- Package `schemas` (+ eslint branded-id exemption, versions.json zod). Size: M.
