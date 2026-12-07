## Files
- 05-source/frontend/app-classroom/src/features/delight/{chapy-model,chapy,chapy-art,cursor,celebrate,level-done,delight-run,prefs}.ts, delight.css, i18n/{vi,en}.json, test/chapy-model.test.ts
- 05-source/frontend/app-classroom/src/routes/site/{use-delight.ts,site-layout.tsx}, routes/arcade/arcade-page.tsx, vite.config.ts (groups zone-delight, zone-fx)
- 05-source/frontend/storage/src/preferences/preferences.ts (celebratedLevels, mascot, lastGame)
- 06-testing/20-e2e/delight.e2e.devices.test.ts

## Phase log
- [x] plan · 2026-11-15 · L; option B (no Tailwind/shadcn/motion/canvas-confetti; GSAP-free CSS + engine-kit confetti + own Chapy art, lazy chunks); owner approved ("đồng ý tiến hành theo như tối ưu nhất … bảo mật … không ngốn RAM … test hiệu năng")
- [x] design · 2026-11-15 · pure mood machine; imperative DOM on engine-kit Scope; CSS-transition walking (no JS frame loop); cursor rAF only while chasing; confetti via engine-kit fx; level done = every HSK word reviewed once, celebrated once per level; arcade opens the next game after the last one
- [x] test · 2026-11-15 · unit 5 (moods, idle, targets, frame-rate-independent cursor, level detection); e2e 8 (taps → moods, hide, reduced motion, cursor card mode, 360 px, heap after GC, idle/sleep/walk CPU)
- [x] build · 2026-11-15 · zone-delight 4.4 KB + zone-fx 1.1 KB gzip; shell 249.2/250 (was 249.6); +0.83 MB heap; ~0 ms CPU walking
- [x] verify · 2026-11-15 · check 542/542, devices 117/117 (before perf fixes) + delight 8/8 after
- [x] review · 2026-11-15 · security PASS; perf: 2 High (infinite SVG animations on sleep/cry, low tier not stilled) + Med (games pulled delight chunk, many IndexedDB connections) + Low (attribute writes per move) → all fixed, re-check pending
- [x] fix · 2026-11-17 · arcade keeps the learner's own pick over the remembered next game; Chapy remounts on vi/en switch; celebrate timeout simplified
- [ ] ship · unblocked (2026-11-30: `pnpm agents:check` green, 0 skills outside `.rulesync/skills`); ready to archive after re-check
