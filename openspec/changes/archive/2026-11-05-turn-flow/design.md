# Plan — change `turn-flow` (lượt gọi tên → chấm → cộng điểm tổ)

## Context
Vòng quay đã chọn được học sinh (quyết định trước, ghi `draw.made`), nhưng tiết học chưa có "lượt": giáo viên chưa chấm được, tổ chưa có điểm, bút trình chiếu chỉ quay. ARCHITECTURE §5 yêu cầu một state machine XState v5 trong `domain`; UX-01..03 yêu cầu ≤ 1 thao tác bắt buộc mỗi lượt, mọi chờ đợi có mặc định + hết giờ, và bút trình chiếu điều khiển được (Next = đúng, Back = chưa). Change này sửa `shared/domain` nên cần duyệt kế hoạch (.claude/rules).

Kết quả mong muốn: Quay → hiện tên → thanh chấm hiện trên màn chiếu → Next/“✓ Chính xác” = +10 cho tổ, Back/“Cảm ơn em” = +2 tham gia, 10 s không chấm = tự ghi “tham gia” (+2) → bảng điểm tổ trên màn chiếu nảy số. Sự kiện được lưu IndexedDB.

## Approach
**1. Domain — `05-source/shared/domain/src/turn/`** (thêm dependency `xstate` 5.x, bản ≥ 2 tuần, pin trong versions.json)
- `turn-machine.ts`: `setup({...}).createMachine` thuần (không DOM, không Date.now, timer qua clock của actor):
  `idle →(DRAWN{studentId,teamId?})→ revealing →(REVEALED | after revealMs)→ judging →(CORRECT | PARTICIPATED | after judgeMs=10 s → PARTICIPATED)→ idle`; `SKIP` từ revealing/judging → idle (không điểm); `DRAWN` mới trong judging = tự chốt "tham gia" cho lượt cũ rồi bắt lượt mới (không bao giờ kẹt).
  Action `judged` (host cung cấp qua `machine.provide`) nhận `{studentId, teamId, verdict, points}`.
- `turn-policy.ts`: `POINTS = { correct: 10, participated: 2 }`, map lựa chọn → `Verdict` (`correct` / `partial` cho "Cảm ơn em" / `timeout`) — chỉ cộng (rule 6), không chữ tiêu cực (UX-06).
- Export từ `domain/src/index.ts`. Test `domain/test/turn-machine.test.ts` với `SimulatedClock` của XState: đủ nhánh, timeout 10 s → participated, DRAWN chồng lượt, SKIP không điểm, property: tổng điểm ≥ 0.

**2. Host — `app-classroom`**
- `host/context-factory.ts`: `HostDeps.onDraw?(r: DrawResult)` — bọc `selection.draw` để báo lượt mới (game không đổi; contracts không đổi).
- `features/lesson-run/model.ts`: `createLessonRun({ log, students, teams, revealMs })` → actor + `judged` = `log.append("answer.judged")` + `log.append("points.awarded")` (qua `checkAward`, `questionId` = `oral-<drawId>` tới khi có ngân hàng câu hỏi); totals tăng dần qua `log.subscribe` + `totalsFold.step` (ALG incremental fold); `subscribe/getSnapshot` cho `useSyncExternalStore`.
  Phím (capture phase trên window, gỡ bằng scope): chỉ khi `judging` — Next/Space/PageDown/→ = CORRECT, Back/PageUp/← = PARTICIPATED, rồi `stopImmediatePropagation` để game không quay tiếp; ngoài `judging` phím đi tiếp tới game.
  `revealMs` = theo `manifest.suspense` (full 6 s, light 2,5 s, none 0) và 0 khi reduced/quiet.
- `features/lesson-run/view.tsx`: `JudgeBar` (2 nút lớn ≥ 56 px, đếm ngược 10 s bằng thanh CSS scaleX, nhãn "✓ Chính xác (+10)" / "Cảm ơn em (+2)") + `Scoreboard` (chip tổ: chấm màu + tên + số; số nảy bằng WAAPI `engine-kit animate` bậc 1, "+10" bay lên; reduced = đổi số tĩnh). Cả hai nằm TRONG vùng trình chiếu.
- `routes/classroom/use-game.ts`: tạo lesson-run mỗi lần gắn game, truyền `onDraw`, `log.subscribe → appRepos().events.append([e])` (lưu bền); trả `{ status, lesson }`. `stage-area.tsx` hiển thị JudgeBar + Scoreboard khi có lesson.
- i18n `lesson.*` vi/en.

**Tái dùng:** `createEventLog`/`subscribe`, `checkAward`, `totalsFold`, `createSelectionService` (domain); `animate`, `createScope` (engine-kit); `appRepos` (app/repos.ts); `EventRepo.append` (storage).

## Files
- domain: `src/turn/turn-machine.ts`, `src/turn/turn-policy.ts`, `src/index.ts`, `test/turn-machine.test.ts`, `package.json`; `versions.json`, `pnpm-lock.yaml`
- app-classroom: `src/host/context-factory.ts`, `src/features/lesson-run/{index.ts,model.ts,view.tsx,keys.ts,test/model.test.ts}`, `src/routes/classroom/{use-game.ts,stage-area.tsx,classroom-page.tsx,classroom.css}`, `src/i18n/{vi,en}.json`
- `06-testing/20-e2e/classroom.e2e.devices.test.ts`
- OpenSpec: `openspec/changes/turn-flow/{proposal,design,tasks}.md`, spec delta (thêm: chấm bằng bút trình chiếu, điểm tổ hiện trên màn chiếu, sự kiện lưu bền)

## Verification
- `pnpm vitest run 05-source/shared/domain` (machine + policy, SimulatedClock) và `05-source/frontend/app-classroom` (lesson-run: phím chỉ bị nuốt khi judging, totals tăng dần, awards hợp lệ).
- `pnpm check` (typecheck, lint, boundaries — domain chỉ import contracts/schemas/xstate, size ≤ 250 KB).
- `pnpm test:devices`: e2e tạo lớp → Vòng quay → Quay → JudgeBar hiện → nhấn PageDown → chip tổ +10, không quay lần nữa; chờ 10 s (clock nhanh qua `page.clock`) → +2; reload → sự kiện có trong IndexedDB `classplay-data.events`.
- Ảnh chụp 1280×720 + 1920×1080 khi trình chiếu; security + perf reviewer; ship (archive, STATE, merge).
