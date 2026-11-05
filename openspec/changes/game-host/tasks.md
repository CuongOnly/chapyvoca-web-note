## Files
- 05-source/frontend/app-classroom/src/host/{registry,context-factory,game-host}.ts
- 05-source/frontend/app-classroom/src/routes/classroom/{use-game.ts,stage-area.tsx,setup-panel.tsx,classroom-page.tsx}
- 05-source/frontend/app-classroom/test/{context-factory,game-host}.dom.test.ts, test/fake-game.ts
- 05-source/frontend/app-classroom/src/i18n/{vi,en}.json, 00-bootstrap/STATE.md (<= 3 lines)

## 1. Host
- [ ] 1.1 registry, context-factory, game-host
- [ ] 1.2 use-game hook; stage area + setup panel wiring
- [ ] 1.3 Check: `pnpm check` && `pnpm test:devices`

## Phase log
- [x] plan · 2026-11-05 · imperative host + thin React hook; game chunks lazy
- [x] design · 2026-11-05 · registry / context-factory (one place) / mountGame Result; silent audio, empty questions until their changes
- [x] test · 2026-11-05 · fake game (scope-based) + game-host tests: 20× mount/destroy leak, contract mismatch, negative award → game.error, draw logged first; red
- [ ] build
- [ ] verify
- [ ] review
- [ ] ship
