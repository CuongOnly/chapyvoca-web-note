## Files
- shared/contracts/src/game-plugin.ts (v2: AssetPort, settings.confetti), 01-design/10-architecture/decisions/ADR-0020-question-images.md
- frontend/storage/src/{ports/asset-repo,dexie/assets.dexie,memory/assets.memory,dexie/db,index}.ts, test/assets.test.ts
- frontend/app-classroom/src/{app/repos.ts,host/{asset-loader,context-factory,registry}.ts,routes/classroom/{use-game.ts,classroom-page.tsx,classroom.css},features/question-bank/{editor-model.ts,editor-fields.tsx,editor-view.tsx,model.ts,view.tsx,test/editor-model.test.ts},i18n/*}, vite.config.ts (CSP blob:), package.json, test/{asset-loader.dom,game-host.dom}.test.ts
- frontend/games/picture-match/** (new), games/{alchemist-match,magic-wheel,radar-spotlight}/src/game.ts + test contexts, shared/testing fakes
- 06-testing/10-conformance/run-all.dom.test.ts, 06-testing/20-e2e/picture-match.e2e.devices.test.ts

## Phase log
- [x] plan · 2026-11-17 · L; owner items 2 (manual questions + images, Drive chosen → waits for OAuth client) and 3 (picture–word game) + confetti in every game
- [x] build · 2026-11-17 · contract v2 + ADR-0020, local asset store (original files), host asset loader (blob: URLs, revoked), manual editor, picture-match game (drag/tap, confetti setting), host .cp-game-root fills the stage (found by e2e)
- [x] verify · 2026-11-17 · unit/dom 575, conformance 4 games, devices 126/126 (picture-match e2e: author → 1600×1200 image intact → wrong/right drag → +10; 360 px), shell 242.2/250
- [ ] Drive upload (needs VITE_PUBLIC_GOOGLE_CLIENT_ID from the owner) · [ ] review · [ ] ship
