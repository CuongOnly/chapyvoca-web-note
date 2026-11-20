# Tasks: fix-career-tabs-style (Size S)

## Files
- 05-source/frontend/app-classroom/src/routes/careers/careers.css
- 05-source/frontend/app-classroom/src/routes/careers/career-lesson.tsx
- 05-source/frontend/app-classroom/src/routes/learn/learn.css (sửa lỗi `content-visibility: auto` trên `.ln-sent` cắt & đè tooltip `.gl-tip`)

## Tasks
- [x] Tách style `.cr-tabs` / `.cr-tab` độc lập khỏi `league.css`, hỗ trợ `[aria-selected="true"]` và tự co giãn đều cho cả 3 thẻ (không hội thoại) lẫn 4 thẻ (có hội thoại).
- [x] Đổi class trong `career-lesson.tsx` từ `lg-tabs` / `lg-tab` sang `cr-tabs` / `cr-tab`.
- [x] Tối ưu giao diện Luyện tập (`.cr-quiz`, `.cr-options`, `.cr-option` có huy hiệu A/B/C/D, nút 3D chạm ≥ 60 px thân thiện di động, phản hồi đúng/sai rõ ràng, nút nghe phát âm + thanh tiến độ), tách khỏi `arcade-games.css`.

## Phase log
- [x] build · 2026-11-19 · Sửa 3 lỗi nút Từ vựng / Mẫu câu / Luyện tập và tối ưu toàn bộ nút trắc nghiệm Luyện tập theo nghề.
