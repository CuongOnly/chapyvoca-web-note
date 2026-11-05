## Why
The server needs one core (config, db, http, security, logging) and per-action modules over the SQL data API.

## What Changes
- Fastify core plugins, withRequest, callFunction/readView, routeFromContract, serializeResponse, error map, helmet/CORS/CSRF, modules per action.

## Out of scope
Anything not listed above; see the phase file for later work.

## Impact
- Phase: B0 (02-backend / 03-frontend / 04-database phase folders).
- Standards: see each file's `@standards` header.

- Also owns the 11 HTTP `*.contract.ts` files in shared/schemas/src/api (moved from schemas-v1, 2026-11-04).
