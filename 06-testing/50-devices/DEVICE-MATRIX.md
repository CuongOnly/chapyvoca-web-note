# DEVICE-MATRIX — Điện thoại và máy tính bảng phải qua (MOB-01…12)

Chạy tự động bằng Playwright (`pnpm test:devices`, sau scaffold) cho Console và `/remote`; kiểm tay trên máy thật mỗi tháng (★).

| # | Nhóm | Kích thước CSS (dọc) | Đại diện | Ghi chú |
|---|---|---|---|---|
| D01 | Điện thoại rất nhỏ | 320 × 568 | iPhone SE đời 1, Android giá rẻ cũ | Mốc tối thiểu MOB-01 |
| D02 | Android phổ thông | 360 × 740–800 | Galaxy A, Redmi, Oppo A ★ | Nhóm đông nhất ở VN |
| D03 | iPhone cỡ nhỏ | 375 × 667 | iPhone SE 2/3 | Không có notch, có nút Home |
| D04 | iPhone tiêu chuẩn | 390–402 × 844–874 | iPhone 13–16 ★ | Dynamic Island, safe area |
| D05 | Android lớn | 412 × 915 | Pixel, Galaxy S | Thanh cử chỉ |
| D06 | Điện thoại rất lớn | 430–440 × 932–956 | iPhone Pro Max / Plus | |
| D07 | Gập dọc (đóng) | ~ 412 × 1000 | Galaxy Z Flip mở ra | Tỉ lệ rất dài |
| D08 | Gập ngang (mở) | ~ 673–904 × 820–900 | Galaxy Z Fold mở ra | Gần vuông, 2 cột |
| D09 | Máy tính bảng | 768–1024 | iPad, tablet Android | Console trên tablet |
| D10 | Nằm ngang | 568–956 × 320–440 | D01–D06 xoay ngang | Chiều cao rất thấp |
| D11 | Chữ hệ thống 200% | D02 + D04 | Cài đặt cỡ chữ lớn | MOB-05 |
| D12 | Bàn phím mở | D02 + D04 | Ô nhập tên/tìm kiếm | MOB-12 |

Trình duyệt: iOS Safari 16.4+ · Chrome Android · Samsung Internet · **Zalo in-app** ★ · Facebook in-app · Chế độ sáng/tối.
Mỗi ca kiểm: không cuộn ngang · mọi nút trong khung nhìn · nút ≥ 48 px (chính ≥ 56) · không chồng lấn · chữ không bị cắt.
