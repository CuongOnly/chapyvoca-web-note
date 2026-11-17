## Files
- 01-design/20-ui-ux/mascot/capybara-web-mascot-studio.html (moved from repo root), 00-bootstrap/30-tools/ui/build-chapy-art.mjs
- 05-source/frontend/app-classroom/public/mascot/chapy/*.svg (generated), src/features/delight/{chapy,chapy-model,chapy-motion,chapy-art,delight-run}.ts, delight.css, chapy-poses.css (generated), i18n/{vi,en}.json, test/chapy-model.test.ts
- 05-source/frontend/app-classroom/src/routes/site/{use-delight.ts,site-layout.tsx}
- 05-source/shared/schemas/src/settings/registry.ts (group "mascot"), 05-source/frontend/app-admin/src/i18n/{vi,en}.json
- 06-testing/20-e2e/delight.e2e.devices.test.ts

## Phase log
- [x] plan · 2026-11-17 · M; owner: follow the studio file, all config in admin, small and cute on phones, optimal but not old-fashioned
- [x] build · 2026-11-17 · art extracted (one pose in DOM, ~1 KB each, lazy), CSS-transition roaming + director, Web Animations poke, sleep → paused after 8 s, admin group "mascot" (11 settings)
- [x] verify · 2026-11-17 · unit 577, devices 131/131 (delight 9: one pose in DOM, admin settings applied, phone ≤ 70 px above nav, heap, idle CPU, sleep stops repainting, walking CPU), shell 243.0/250
- [ ] review · [ ] ship
