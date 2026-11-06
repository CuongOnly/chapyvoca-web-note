## Interfaces
- `RoomStore` (server, `core/remote/room-store.ts`): `create`, `join`, `approve`, `send`, `listen`, `roleOf` and `close`. Expected failures are `RoomError` values (`not_found | forbidden | taken | busy`), which are mapped once in `room-error.ts`.
- Keys are 32 random bytes in base64url. They are compared in constant time and never logged.
  - The phone key travels only in POST bodies and the `x-remote-key` header, never in URLs.
  - A wrong key and an unknown room both return 404, so the response does not reveal whether a room exists.
- Roles come from the key, never from the client:
  - The phone may send only commands (objects with `type`).
  - The host may send only state.
  - A wrong role returns 400.
- Events go out over `GET /api/remote/rooms/:code/events` as an SSE stream: `joined`, `approved`, `rejected`, `message` and `closed`. A heartbeat is sent every 25 s. When the client disconnects, the timer is cleared and the listener removed.
- Commands are `next`, `back`, `correct`, `thanks`, `volunteer{studentId}` and `quiet{on}`. State is `{phase, student, volunteers ≤ 6, teams ≤ 8, quiet, game}` and is strict Zod on both sides.
- Classroom mapping:
  - `next` and `back` become synthetic PageDown and PageUp, so the existing clicker path in `lesson-run/keys.ts` handles them.
  - `correct` and `thanks` call `lesson.send`.
  - `volunteer` calls `lesson.volunteer`.
  - `quiet` toggles quiet mode.

## Reuse
- `defineContract` / `routeFromContract`, `HttpError`, and the rate groups.
- From api-client: `request` and `Result`.
- `POINTS` from domain.
- `lesson-run` keys and model.
- `cp-button` and the tokens.

## Files
See `tasks.md`.
