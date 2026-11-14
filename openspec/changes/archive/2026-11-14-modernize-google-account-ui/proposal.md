# Proposal

## Why

1. **Gom đăng nhập Google vào đúng thẻ Cá nhân (icon học viên):** Đặt nút Google tách rời trên thanh đầu trang làm rối bố cục. Người dùng muốn tích hợp đăng nhập/tài khoản Google ngay bên trong phần **Cá nhân (icon học viên)** và trang `/ca-nhan`.
2. **Ảnh đại diện mặc định từ Google + Đăng xuất & Đổi tài khoản Google đẹp mắt:** Bảng `auth."user"` đã lưu `image` từ Google OAuth nhưng API chưa trả về giao diện. Cần lấy ảnh Google làm avatar mặc định (có fallback về Chapy/chữ cái đầu khi mất mạng), bổ sung nút **Đổi tài khoản Google khác** và **Đăng xuất** trực quan, hiện đại.
3. **Nâng cấp giao diện hiện đại hơn (Modern Tactile Bento UI):** Giao diện hiện tại dùng viền dày 5–6 px phẳng và bóng cứng một lớp nhìn hơi đơn giản, cũ kỹ. Cần tinh chỉnh hệ thống thẻ, thanh đầu trang, trang Cá nhân `/ca-nhan`, trang chủ và góc học tập theo phong cách **Modern Tactile Bento** (bề mặt có chiều sâu, viền mảnh 1.5–2 px kết hợp viền sáng nội bộ `inset 0 1px 0`, bóng đổ đa tầng mềm mại, bố cục Bento hiện đại).

## What Changes

- **Phần 1 — Ảnh đại diện Google (`googleImage`) & Hợp đồng dữ liệu:**
  - Mở rộng `sessionResolver` (`AuthUser.image`) và `getLearnerProfileContract` thêm `googleImage: z.string().url().nullable().optional()` (chỉ nhận URL `https://*.googleusercontent.com/...` hợp lệ, không lộ email/S1).
  - Cho phép `https://*.googleusercontent.com` trong `img-src` của CSP (`vite.config.ts`) với `referrerPolicy="no-referrer"` trên thẻ `<img>` và tự động fallback về ảnh Chapy / chữ cái đầu nếu ảnh lỗi hoặc ngoại tuyến.
- **Phần 2 — Tích hợp Google vào icon Học viên (Popover Cá nhân) & Trang `/ca-nhan` mới:**
  - Bỏ nút Google rời rạc ngoài thanh đầu trang; thay bằng **thẻ Học viên đa năng** (`.sh-learner` kèm menu thả/popover Cá nhân hoặc điều hướng `/ca-nhan`):
    - **Khi là khách:** Hiện avatar Chapy kèm huy hiệu Google nhỏ; bấm vào mở menu/trang Cá nhân với thẻ mời đăng nhập Google đẹp mắt.
    - **Khi đã đăng nhập:** Hiện **ảnh đại diện Google** ngay trên icon học viên ở thanh đầu trang + tên + thanh XP + sao; trên `/ca-nhan` hiển thị thẻ **Tài khoản Google đã kết nối** với 2 nút rõ ràng: **Đổi tài khoản Google** (`switchGoogleAccount`: đăng xuất phiên cũ rồi mở ngay màn chọn tài khoản Google mới) và **Đăng xuất** (`signOutAccount`).
- **Phần 3 — Hiện đại hóa giao diện (Modern Tactile Bento Polish):**
  - **Đầu trang (`site.css`):** Thanh điều hướng nổi bo tròn hiện đại, viền sáng tinh tế, đổ bóng đa tầng mềm mại, menu thả có hiệu ứng mượt.
  - **Trang Cá nhân (`/ca-nhan`, `account.css`):** Bố cục **Bento Dashboard** gồm:
    1. *Thẻ nhận diện (Identity Hero):* Ảnh đại diện Google kích thước lớn có vòng sáng cấp độ, huy hiệu Google đã xác thực, các chip thông tin HSK/mục tiêu có icon.
    2. *Lưới 3 ô chỉ số Bento (XP, Chuỗi ngày, Từ đã thuộc):* Số liệu `tabular-nums` cỡ lớn, nền chuyển sắc nhẹ.
    3. *Khu vực quản lý tài khoản Google:* Nút **Đổi tài khoản Google** và **Đăng xuất** tách biệt, rõ ràng; màn đăng nhập cho khách có bố cục 2 cột/thẻ lợi ích hiện đại và nút Google chuẩn Material 3 có chiều sâu.
  - **Thẻ trang chủ & Góc học tập (`home.css`, `learn.css`):** Thay viền dày 5–6 px thô bằng bề mặt Bento hiện đại (viền 1.5–2 px tinh tế, `inset 0 1px 0` ánh sáng mặt trên, bóng đổ kép tạo độ nổi sang trọng mà vẫn giữ trọn chất ấm áp của thương hiệu ChapyVoca).

## Options

1. **Tích hợp Google vào thẻ Học viên + Avatar Google + Đổi tài khoản/Đăng xuất + Nâng cấp CSS theo hướng Modern Tactile Bento (chọn):** Giữ nguyên kiến trúc component và ngân sách hiệu năng (0 thư viện mới, chỉ CSS + SVG), giải quyết triệt để cảm giác "đơn giản cũ kỹ" bằng hệ thống bề mặt có chiều sâu.
2. **Chỉ sửa trang `/ca-nhan`, giữ nguyên viền 6 px ở các trang khác:** Không giải quyết được cảm giác cũ kỹ chung của toàn trang. Loại.
3. **Thêm thư viện UI ngoài (Tailwind/Radix/MUI):** Vi phạm ADR-0002 và vượt ngân sách bundle 250 KB gzip. Loại.

## Out of scope

- Không hiển thị địa chỉ email đăng nhập lên giao diện (tuân thủ SEC-01).
- Không thay đổi logic chấm điểm hoặc cơ sở dữ liệu PostgreSQL (`auth."user".image` đã có sẵn).

