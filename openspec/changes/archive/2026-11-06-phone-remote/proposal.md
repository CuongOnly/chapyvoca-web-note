## Why
Teachers walk around the class. With the phone remote, their own phone can judge answers, call volunteers, start the next turn and switch on quiet mode on the projector screen, without going back to the laptop. This works even when the school has no presenter clicker.
(The owner dropped this on 2026-11-05 and restored it the same day: "đó cũng là 1 chức năng hay".)

## Options
1. **Server relay (chosen):** in-memory rooms on the Fastify server. Messages travel over SSE (read with `fetch`, so the key stays in a header) plus POST. This uses no new dependency and works through Zalo and Facebook in-app browsers.
2. WebRTC data channel: this needs a signalling server anyway, plus STUN/TURN, and NAT problems are common on school Wi‑Fi.
3. WebSocket: it would need a new plugin (`@fastify/websocket`, so an ADR), and SSE already covers server → client.

## What Changes
- **Server:** `core/remote` holds the room store and SSE route. `modules/remote` has five actions: create, join, approve, send, close. Rooms are public (no account), rate-limited, and expire after 2 h; at most 500 rooms exist at once.
- **Schemas:** remote contracts plus `remote/messages.ts`, which defines strict command and state shapes.
- **api-client:** five endpoints plus `openRemoteEvents`, an SSE reader built on fetch.
- **Classroom:** `features/remote-host` shows a card in the setup panel with code, approve/deny and stop. It turns phone commands into the existing keys and lesson events, and publishes the turn state (throttled to 250 ms).
- **Phone `/remote` (`/dieu-khien`):** shows the code form, a wait for approval, the called student, up to 6 volunteer tiles, Back / Thanks (+2) / Next or ✓ (+10), quiet mode and wake lock.

## Out of scope
Several phones per class, rooms shared across server instances (single instance for now), and recap on the phone.

## Impact
- Standards: SEC-01/04/12/21, UX-01..07, MOB-01..12, ALG (throttle, full-jitter retry already in api-client).
- No database change. No new dependency.
