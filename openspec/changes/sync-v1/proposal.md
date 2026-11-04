## Why
Phase 3 sends local events to the server without loss or duplicates over unreliable school Wi-Fi.

## What Changes
- api-client http core + per-action endpoints, outbox with HLC (ALG-09), full-jitter retry (ALG-11), single-flight.

## Out of scope
Anything not listed above; see the phase file for later work.

## Impact
- Phase: F5 (02-backend / 03-frontend / 04-database phase folders).
- Standards: see each file's `@standards` header.
