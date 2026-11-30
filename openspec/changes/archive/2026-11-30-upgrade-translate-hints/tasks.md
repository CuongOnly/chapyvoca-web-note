# Tasks: upgrade-translate-hints

## Phase log
- [x] cp-plan · 2026-11-30 · chọn A (cụm từ + chờ theo độ dài).
- [x] cp-build+test · 2026-11-30 · type-hint-model + type-hint + answer-type; test/type-hint.dom.test.ts 3/3.

- [x] cp-review · 2026-11-30 · perf PASS (+ sửa: chỉ nạp bộ pinyin khi sắp gợi ý, khung gợi ý dưới bàn phím/nút Kiểm tra (không đẩy phím), aria-live chỉ dòng gợi ý).
- [x] cp-ship · 2026-11-30 · commit + push main.

## Files
- `05-source/shared/schemas/src/zh/practice-settings.schema.ts`
- `05-source/frontend/app-classroom/src/routes/practice/type-hint-model.ts`
- `05-source/frontend/app-classroom/src/routes/practice/type-hint.tsx`
- `05-source/frontend/app-classroom/src/routes/practice/answer-type.tsx`
- `05-source/frontend/app-classroom/src/routes/practice/practice.css`
- `05-source/frontend/app-classroom/src/routes/practice/i18n/{vi,en}.json`
- `05-source/frontend/app-classroom/test/type-hint.dom.test.ts`

## Checklist
- [x] pnpm check
- [x] perf-reviewer
- [x] commit + push
