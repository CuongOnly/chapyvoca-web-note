# Proposal: Nâng cấp tranh minh họa "Bản đồ học tập kỳ thú"

## Why
Bản đồ học tập kỳ thú (`map-art.tsx`) trước đây dùng hình học SVG tối giản nên chưa tạo cảm hứng khám phá cho người học. Thay bằng tranh minh họa 2D chi tiết cao (`public/brand/learning-map.jpg`, 1280×714, 188 KB) đúng tông nắng ấm ChapyVoca với 6 địa danh khớp 6 trạm học (lâu đài trò chơi, rừng tre hoa đào, cổng đá, làng đèn lồng, thành phố cổ–hiện đại, sông cầu vòm đỏ), đồng thời nâng cấp giao diện 6 nút trạm nổi 3D và giảm kích thước shell JS.

## Options
1. **Option A (Chọn)**: Dùng ảnh minh họa tĩnh tối ưu (`public/brand/learning-map.jpg`) qua `<img>` + nâng cấp 6 nút trạm 3D & căn vị trí khớp địa danh; giảm ~1 KB shell JS, tải nhanh, giữ nguyên 6 `<SiteLink>` thật cho SEO & truy cập.
2. **Option B**: Vẽ SVG inline nhiều lớp phức tạp hơn. Làm tăng shell JS (đang sát trần 250 KB) và kém chi tiết mỹ thuật hơn.

## Out of scope
- Không thay đổi danh sách 6 trạm, đường dẫn, hay hành vi điều hướng.
