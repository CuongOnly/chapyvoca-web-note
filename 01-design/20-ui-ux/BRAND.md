# BRAND — ChapyVoca & linh vật Chapy

> Tên web (thương hiệu, mọi chữ người dùng thấy): **ChapyVoca**. Linh vật: **Chapy** — chú chuột lang nước (capybara) đội mũ tốt nghiệp, đeo kính, đọc sách.
> Tên mã nội bộ trong code vẫn là `classplay` / skill `cp-*` (ADR-0012). Quyết định: ADR-0012 · Change: `openspec/changes/brand-chapyvoca`.

## 1. Tệp thương hiệu (nguồn sự thật)
| Tệp | Dùng cho | Ghi chú |
|---|---|---|
| `10-other/assets/brand/chapyvoca-logo-master.png` | Logo đầy đủ (Chapy + chữ ChapyVoca), nền trong suốt | 1600 px, đã tách nền ca-rô giả |
| `10-other/assets/brand/chapy-mascot-master.png` | Linh vật Chapy cả cảnh | 1024 px |
| `10-other/assets/brand/chapy-icon-master.png` | Biểu tượng tab: đầu Chapy trên hình tròn kem | 1024 px; mũ được phép tràn khỏi vòng tròn |
| `10-other/assets/brand/chapy-icon-maskable-master.png` | Icon PWA “maskable” (Android cắt tròn/vuông bo) | vùng an toàn 76 % |

Bản xuất bản web (đã nén) nằm ở `05-source/frontend/app-classroom/public/`:
`favicon.ico` (16/32/48) · `icon-48/96/144/192/512.png` (bội số 48, chuẩn Google) · `icon-maskable-512.png` · `apple-touch-icon.png` (180) ·
`og-image.jpg` (1200×630, ảnh khi chia sẻ Zalo/Facebook) · `brand/chapyvoca-logo-{480,960}.webp` · `brand/chapy-{256,512}.webp`.
Không sửa tay bản xuất; muốn đổi → sửa master rồi xuất lại (lệnh trong change `brand-chapyvoca`).

## 2. Màu thương hiệu (lấy mẫu từ logo → token)
| Token | Màu | Vai trò | Tương phản trên kem `#FFF8EC` |
|---|---|---|---|
| `brand-chapy` | `#A85A24` | Nút chính (chữ trắng 5.1 : 1), chữ nhấn — tối hơn màu logo `#B45F27` (4.3 : 1, chỉ dùng trong ảnh) | 4.8 : 1 |
| `brand-honey` | `#D5983C` | Điểm nhấn, sao, vệt sáng — **chỉ trang trí**, không dùng cho chữ | 2.4 : 1 |
| `brand-voca` | `#2B727B` | Chữ "Voca", liên kết, trạng thái chọn | 5.2 : 1 |
| `brand-voca-deep` | `#1F5060` | Tiêu đề, nền tối dịu | 8.4 : 1 |
| `brand-leaf` | `#5D6E55` | Dây lá, thành công nhẹ | 5.2 : 1 |
| `brand-bark` | `#3A2418` | Chữ thân (thay mực tím cũ) | 13.8 : 1 |
| `brand-cream` | `#FFF8EC` | Nền sáng mặc định | — |
Nền tối: `#1C1512`, chữ `#FFF1DE` (16 : 1), nhấn cam `#E39A5B` (7.8 : 1), xanh `#6FC3C9` (8.9 : 1).
Các theme khối lớp (DESIGN-SYSTEM §1) giữ cấu trúc token; theme `g1-2`, `g3-5` lấy màu gốc từ bảng này.

## 3. Chapy xuất hiện ở đâu (và không ở đâu)
| Nơi | Chapy làm gì | Giới hạn |
|---|---|---|
| Tab trình duyệt, kết quả Google, icon cài app | Đầu Chapy (favicon) | URL ổn định, không đổi thường xuyên |
| Vùng game / chế độ Trình chiếu (ADR-0014) — mở tiết / chờ lớp | Chapy chào lớp + logo | ≤ 3 s, tắt được bằng chế độ yên tĩnh |
| Vùng game / Trình chiếu — hết lượt / hết tiết | Chapy cổ vũ cả lớp (khen **tập thể**, không chê ai) | 1 khoảnh khắc/tiết (DESIGN-SYSTEM §11) |
| Trạng thái trống, mất mạng, lỗi, đang tải | Chapy đọc sách / ngủ gật | ảnh tĩnh `chapy-256.webp` |
| Điện thoại giáo viên (remote) | Chỉ icon nhỏ cạnh tên lớp | không ảnh lớn, không chuyển động (MOB-07) |
| **Không**: trong lúc học sinh đang trả lời | — | linh vật không được tranh sự chú ý với câu hỏi |

Chuyển động: bậc thấp nhất của thang media (MOTION-MEDIA §1) — CSS transform "thở" 1 → 1.02 trong 4 s, tắt khi `prefers-reduced-motion`/yên tĩnh.
Tư thế mới (vui, suy nghĩ, cổ vũ, ngủ) phải **cùng nét vẽ** với bản gốc, nền trong suốt thật, ghi vào `10-other/assets/LICENSES.md` trước khi dùng.
Chữ thay thế (alt): "Chapy, chú chuột lang nước của ChapyVoca". Không dùng Chapy với nội dung chê bai, điểm âm, hay quảng cáo bên thứ ba.

## 4. Hiện tên ChapyVoca + icon Chapy trên Google
Google chỉ dùng favicon của **trang chủ tên miền** (không phải thư mục con), một icon cho mỗi hostname; ảnh vuông, nên ≥ 48 px;
Googlebot và Googlebot-Image phải tải được trang chủ và tệp icon (không chặn bằng robots.txt). Cập nhật có thể mất vài ngày đến vài tuần.
Tên trang web: dữ liệu có cấu trúc `WebSite` (`name: "ChapyVoca"`) trên trang chủ + `<title>` + `og:site_name` nhất quán.
Mẫu `<head>` và manifest: `openspec/changes/brand-chapyvoca/draft/`. Sau khi lên mạng: gửi trang chủ trong Search Console → URL Inspection → Request indexing.
