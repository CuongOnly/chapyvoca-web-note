# Tasks: add-kept-levels

## Phase log
- [x] cp-plan · 2026-11-27 · Size L; chọn A (máy chủ xác nhận + ghi cấp đã giữ); tách add-quick-plans + add-kept-levels; chủ dự án duyệt ("có"; HSK 7–9 giữ theo cùng luật).
- [x] cp-design · 2026-11-27 · Cấp đã giữ đi trong report.my_entitlement (cột kept_levels ở cuối) để mỗi db.ts vẫn chỉ MỘT lệnh report.*; dải id đọc từ manifest của máy chủ.
- [x] cp-build · 2026-11-27 · SQL (V0011, api.learner_keep_level, my_entitlement), máy chủ (keep-level, get-zh-pack, get-my-access), trình duyệt (keptLevels, useKeepFinishedLevels, lời Chapy).
- [x] cp-test/verify · 2026-11-27 · pnpm test:db 255/255 (13 check mới); pnpm check exit 0 (154/706), shell 248.8/250, zh 98.4/120.
- [x] cp-review · 2026-11-27 · perf PASS (+ sửa: đẩy lượt mới rồi hỏi lại, tối đa 5 lần, lần lượt); security BLOCK → sửa (period_id + thu hồi, kiểm dải chống NULL/âm, đệm manifest theo mtime) → PASS.
- [x] cp-ship · 2026-11-27 · commit trên feat/content-gate (chưa push). Chủ dự án: pnpm db:apply (Neon chapyvoca-0) + deploy Render chapyvoca-0.

## Files
- `05-source/database/70-migrations/V0011__learner-kept-levels.sql`
- `05-source/database/40-functions/api/learner-keep-level.sql`
- `05-source/database/50-views/report/my-entitlement.sql`
- `05-source/database/90-tests/api/learner-kept-levels.test.sql`
- `05-source/database/apply-order.json`
- `05-source/shared/schemas/src/api/learner/keep-level.contract.ts`
- `05-source/shared/schemas/src/api/learner/index.ts`
- `05-source/shared/schemas/src/api/billing/get-my-access.contract.ts`
- `05-source/frontend/api-client/src/endpoints/learner/keep-level.api.ts`
- `05-source/frontend/api-client/src/endpoints/learner/index.ts`
- `05-source/backend/server/src/core/zh/level-ranges.ts`
- `05-source/backend/server/src/core/billing/entitlement.ts`
- `05-source/backend/server/src/modules/learner/keep-level/{route,service,db}.ts`
- `05-source/backend/server/src/modules/learner/index.ts`
- `05-source/backend/server/src/modules/public/get-zh-pack/{service,db}.ts`
- `05-source/backend/server/src/modules/billing/get-my-access/service.ts`
- `05-source/backend/server/test/core/level-ranges.test.ts`
- `05-source/frontend/app-classroom/src/app/api-zone.ts`
- `05-source/frontend/app-classroom/src/routes/shared/{pack-unlock,level-gate,keep-levels}.ts`
- `05-source/frontend/app-classroom/src/routes/shared/lock-i18n/{vi,en}.json`
- `05-source/frontend/app-classroom/src/routes/learn/learn-bits.tsx`
- `05-source/frontend/app-classroom/test/keep-levels.test.ts`
- `05-source/frontend/app-classroom/vite.config.ts` (keep-level vào zone-api, keep-levels vào zone-learn — giữ shell)
- `openspec/changes/add-kept-levels/design.md`

## Checklist
- [x] Bảng + api.* + view + test SQL
- [x] Endpoint keep-level + get-zh-pack mở cấp đã giữ + get-my-access trả keptLevels
- [x] Trình duyệt: cấp đã giữ = mở, tự giữ khi đạt 100% lúc còn gói, lời Chapy
- [x] pnpm check
- [x] security-reviewer + perf-reviewer
- [x] Commit; còn lại: chủ dự án chạy `pnpm db:apply` trên Neon chapyvoca-0 + deploy Render chapyvoca-0
