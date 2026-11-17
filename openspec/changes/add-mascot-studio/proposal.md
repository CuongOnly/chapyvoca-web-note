# add-mascot-studio — Chapy theo bản thiết kế mascot studio, cấu hình trong admin (size M)

## Why
Chủ dự án 2026-11-17: sửa phần mascot di chuyển dựa theo `capybara_web_mascot_studio.html` (10 hành động kawaii trên đảo cỏ); mọi cấu hình đặt trong admin; trên điện thoại nhỏ xinh; code đưa lên web phải tối ưu hiệu suất, đẹp, không ngốn RAM nhưng không quá đơn giản.

## What changes
1. Bản thiết kế chuyển vào `01-design/20-ui-ux/mascot/`; công cụ `build-chapy-art.mjs` tách ra `public/mascot/chapy/island.svg` + 10 `pose-*.svg` (~1 KB gzip mỗi tệp) và `chapy-poses.css` (keyframes, luật theo `[data-pose]`). Không mang Tailwind CDN, không vòng rAF.
2. Chỉ MỘT tư thế trong DOM, tải khi cần (DOMParser + importNode, từ chối mã chạy); đi bằng CSS transition trên transform; đạo diễn tự đổi hành động; chạm → nảy (Web Animations) + hạt + lời thoại; lâu không chạm → ngủ, 8 s sau dừng hẳn hoạt ảnh; tab ẩn → dừng; giảm chuyển động / máy yếu → đứng yên.
3. Nhóm cài đặt quản trị "Linh vật Chapy": bật, đi dạo, cỡ máy tính, cỡ điện thoại (ẩn / tí hon / nhỏ xinh), tốc độ, màu lông (4), đảo cỏ, tự đổi hành động, nhịp đổi, thời gian ngủ, lời chào. "Mức hiệu ứng: tắt" → không tải gì.

## Impact
schemas settings registry, app-admin i18n, app-classroom features/delight (chapy, chapy-model, chapy-motion, chapy-art, delight-run, css, i18n), routes/site (use-delight, site-layout), public/mascot, 00-bootstrap/30-tools/ui/build-chapy-art.mjs, 06-testing delight e2e.
