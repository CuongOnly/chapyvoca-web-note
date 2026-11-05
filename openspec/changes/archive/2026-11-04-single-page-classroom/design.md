## Interfaces / files

```
app-classroom/src/routes/classroom/
  classroom-page.tsx   — <ClassroomPage/>: top bar (brand, LocaleSwitch, Trình chiếu) + setup panel + in-page stage area
  setup-panel.tsx      — grade band select, dark scheme, quiet mode, game cards (honest "Sắp có" until games ship)
  stage-area.tsx       — the game area: waiting screen now (Chapy + "Chọn trò chơi để bắt đầu"); later the GameHost container
  presentation.ts      — usePresentation(ref): enter/exit/toggle full screen (Fullscreen API, CSS fallback for iPhone Safari),
                         `F` toggles, Esc exits (native), returns { active, toggle }
  classroom.css        — layout (panel beside area ≥ 1024 px, stacked below), :fullscreen / .is-presenting styles
app-classroom/src/app/router.tsx — RouteId = "home" | "classroom"; /lop-hoc, /app; /console and /stage replaced by /lop-hoc (history.replaceState)
app-classroom/src/app/shell-context.tsx — single window: no stage channel; role removed (persist always)
```
Removed: routes/console/console-page.tsx (moved: locale-switch.tsx → routes/shared/), routes/stage/stage-page.tsx,
06-testing/20-e2e/stage-sync.e2e.devices.test.ts, 06-testing/50-devices/console.devices.test.ts (replaced by classroom.devices.test.ts).
engine-kit `stage-channel.ts` stays (phone remote, F19) but is no longer imported by the app.

Presentation mode: the stage area shows only StudentPublic data (SEC-03); the setup panel is outside the full-screen element so
nothing private is projected. Motion: area scales in (rung 0, transform/opacity, reduced-motion safe).

## Reuse check
| Need | Existing | Decision |
|---|---|---|
| Theme/lang/quiet state + persistence | shell-context, shell-state, Dexie prefs | reuse (simplified: one window) |
| Waiting screen art | stage-page (logo + text) | moved into stage-area |
| Device checks | viewports.ts, serve-dist.ts | reuse |

## Rejected approaches
- Keeping /stage as a hidden fallback — owner rejected the second window (ADR-0014); old links redirect instead.

## Budgets
- classroom chunk ≤ 6 KB gzip JS; no new dependency; Fullscreen enter < 100 ms.
