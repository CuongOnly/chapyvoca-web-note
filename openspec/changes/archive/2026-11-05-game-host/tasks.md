## Files
- 05-source/frontend/app-classroom/src/host/{registry,context-factory,game-host}.ts
- 05-source/frontend/app-classroom/src/routes/classroom/{use-game.ts,stage-area.tsx,setup-panel.tsx,classroom-page.tsx,classroom.css}
- 05-source/frontend/app-classroom/test/{context-factory,game-host}.dom.test.ts, test/fake-game.ts
- 05-source/frontend/app-classroom/src/i18n/{vi,en}.json, 00-bootstrap/STATE.md (<= 3 lines)

## 1. Host
- [x] 1.1 registry, context-factory, game-host
- [x] 1.2 use-game hook; stage area + setup panel wiring
- [x] 1.3 Check: `pnpm check` && `pnpm test:devices`

## Phase log
- [x] plan · 2026-11-05 · imperative host + thin React hook; game chunks lazy
- [x] design · 2026-11-05 · registry / context-factory (one place) / mountGame Result; silent audio, empty questions until their changes
- [x] test · 2026-11-05 · fake game (scope-based) + game-host tests: 20× mount/destroy leak, contract mismatch, negative award → game.error, draw logged first; red
- [x] build · 2026-11-05 · context-factory (selection/checkAward/log, silent audio, empty questions), mountGame (contract check, Result, idempotent destroy), empty registry, useGame hook (crypto seed, per-session log, governor sampling), stage area game box + setup panel picks; check 177 + devices 55 green
- [x] verify · 2026-11-05 · fresh clone: pnpm check 177/177, test:devices 55/55
- [x] review · 2026-11-05 · security-reviewer BLOCK → fixed: (HIGH) mỗi lần gắn có root riêng + MountOptions.signal, kiểm tra trước start() → hết race đổi game khi đang tải; (HIGH) start() ném lỗi → instance.destroy(); (HIGH) useGame chỉ phụ thuộc [container, gameId, roster], locale/theme/quiet là getter sống → đổi cài đặt không mất phiên; (LOW) chỉ chép trường StudentPublic, từ chối award.unknown_student/unknown_team, lỗi bất ngờ qua onError (mặc định chỉ ném lại ở DEV). +5 test; check 181 + devices 55 green
- [x] ship · 2026-11-05 · archived
