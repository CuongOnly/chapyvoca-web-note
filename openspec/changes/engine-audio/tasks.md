## Files
- 05-source/frontend/engine-kit/src/audio/audio-manager.ts, 05-source/frontend/engine-kit/src/audio/index.ts
- 05-source/frontend/engine-kit/test/audio/test-audio.chromium.ts (port of draft/test-audio.chromium.mjs to Playwright test)
- 05-source/frontend/app-classroom/src/audio/wire-audio.ts (unlock button, visibilitychange, quiet/mute, cue → visual flash)
- package.json (scripts media:zzfx, media:build, media:check; devDependency zzfx@1.4.0; remove howler)
- .gitattributes (Git LFS for 05-source/frontend/media-src/**), .gitignore (05-source/frontend/app-classroom/public/media/)
- .github/workflows/ci.yml (media job)
- 00-bootstrap/STATE.md (<= 3 lines)

## 1. Engine
- [ ] 1.1 Move `draft/audio-manager.ts` into engine-kit; import `AudioPort`, `AudioCue`, `GradeBand` from contracts
- [ ] 1.2 Port the 16 Chromium checks to a Playwright test using generated media from `00-bootstrap/30-tools/media`
- [ ] 1.3 Check: `pnpm check && pnpm --filter engine-kit test:browser`

## 2. Host wiring
- [ ] 2.1 Unlock from "Bắt đầu tiết học"; one AudioManager per session; destroy on session end
- [ ] 2.2 Console: mute toggle always visible; quiet mode switch; cue events show a visual pulse on Stage
- [ ] 2.3 Check: e2e "start lesson → cue → quiet → mute" passes at tiers high/low

## 3. Pipeline
- [ ] 3.1 Add scripts + LFS + CI job; `pnpm media:build && pnpm media:check` on sample assets
- [ ] 3.2 Check: `pnpm spec:validate && pnpm agents:check`

## Phase log
- [x] plan · 2026-11-03 · proposal written
- [x] design · 2026-11-03 · design + draft code verified (see draft/)
- [ ] test
- [ ] build
- [ ] verify
- [ ] review
- [ ] ship
