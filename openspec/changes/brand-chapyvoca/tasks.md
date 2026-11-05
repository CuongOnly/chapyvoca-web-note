# Tasks — brand-chapyvoca

## Files
- 05-source/frontend/app-classroom/index.html
- 05-source/frontend/app-classroom/public/manifest.webmanifest
- 05-source/frontend/app-classroom/public/robots.txt
- 05-source/frontend/ui/src/tokens/brand.css
- 05-source/frontend/ui/src/components/mascot/{mascot.ts,mascot.css,mascot.test.ts}
- 06-testing/50-devices/brand-head.spec.ts

## Tasks
- [x] Copy `draft/index-head.html` into index.html `<head>` (done in host-shell); real domain still to set in canonical/og:url/JSON-LD.
- [x] (host-shell) Add manifest + robots.txt (allow `/`, `/favicon.ico`, `/icon-*.png`; disallow `/console`, `/api`).
- [ ] Brand tokens + mascot component (alt text, `prefers-reduced-motion`, quiet mode).
- [ ] Test: head has one `<title>` "ChapyVoca", icon links resolve (200), icons square and multiple of 48, JSON-LD parses with name ChapyVoca.
- [ ] Re-export assets only from `10-other/assets/brand/*-master.png` (script lives in `00-bootstrap/30-tools/media/`).

## Phase log
- 2026-11-04 plan+design: assets exported, drafts written (this change). Next: cp-test after scaffold-monorepo.
