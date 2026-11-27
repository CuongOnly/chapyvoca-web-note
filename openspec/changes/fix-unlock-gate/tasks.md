# Tasks: fix-unlock-gate

## Phase log
- [x] cp-plan · 2026-11-27 · Kiểm tra 2024b46 + 7d20a3d; 6 lỗi; chọn A (hook useLevelAccess dùng chung).
- [x] cp-build · 2026-11-27 · Sửa 11 tệp + 2 tệp test mới (unlock-gate, pack-unlock-paid).
- [x] cp-verify · 2026-11-27 · pnpm check exit 0: 150 tệp / 698 test xanh, shell 248.3/250 KB, zh 97.4/120 KB. Chưa chụp màn hình (pnpm dev chưa có).
- [x] cp-review · 2026-11-27 · security PASS; perf PASS + 2 Medium (đọc IDB lặp, danh sách co giật) → sửa: kho tiến độ dùng chung, trạng thái loading/AccessHold, bộ đệm % chung; check lại xanh 151/699, shell 248.3/250.
- [x] cp-ship · 2026-11-27 · commit trên feat/content-gate (chưa push).

## Files
- `05-source/frontend/app-classroom/src/routes/shared/pack-unlock.ts`
- `05-source/frontend/app-classroom/src/routes/shared/level-gate.ts`
- `05-source/frontend/app-classroom/src/routes/shared/lock-i18n/vi.json`
- `05-source/frontend/app-classroom/src/routes/shared/lock-i18n/en.json`
- `05-source/frontend/app-classroom/src/routes/learn/learn-bits.tsx`
- `05-source/frontend/app-classroom/src/routes/learn/deck-view.tsx`
- `05-source/frontend/app-classroom/src/routes/learn/text-views.tsx`
- `05-source/frontend/app-classroom/src/routes/learn/topic-picker.tsx`
- `05-source/frontend/app-classroom/src/routes/learn/speaking-view.tsx`
- `05-source/frontend/app-classroom/src/routes/practice/translate-page.tsx`
- `05-source/frontend/app-classroom/src/routes/arcade/arcade-page.tsx`
- `05-source/frontend/app-classroom/test/unlock-gate.dom.test.ts`
- `05-source/frontend/app-classroom/test/pack-unlock-paid.dom.test.ts`
- `05-source/frontend/app-classroom/src/routes/learn/corner-progress.ts` (review hiệu năng: đọc tiến độ dùng chung)
- `05-source/frontend/app-classroom/test/corner-progress-shared.dom.test.ts`

## Checklist
- [x] paidBypass = gói còn hạn hoặc tài khoản miễn phí (không tính "chưa mở bán")
- [x] Hỏi lại quyền khi quay lại tab (≥ 5 phút) → gói hết hạn khoá ngay
- [x] useLevelAccess + màn che 2 dòng cho cả khoá tiến độ lẫn khoá trả phí, đếm theo manifest, `inert`
- [x] Cấp chưa mở: tự hiện lời Chapy; Luyện dịch / Trò chơi / Luyện nói không cho bắt đầu
- [x] Nút mua chỉ hiện khi đã mở bán
- [x] Giao tiếp: nhóm đang chọn bị khoá → về nhóm cao nhất đã mở
- [x] pnpm check xanh
- [x] cp-review (security-reviewer + perf-reviewer) → cp-ship (commit)
