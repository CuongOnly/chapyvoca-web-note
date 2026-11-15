# add-paywall — mua gói online, tự mở và tự hết hạn chính xác (size L)

## Why
Chủ dự án (2026-11-15): 5 bài/chủ đề đầu mỗi góc miễn phí; phần còn lại cần đăng nhập + mua gói
(1T 89.000đ · 3T 160.000đ · 6T 267.000đ · 1N 427.000đ · 3N 961.000đ). Thanh toán VietQR tự xác nhận.
Vì liên quan tiền: số tiền và ngày hết hạn phải chính xác, không trùng, không mất, kiểm được.

## What changes (quy tắc tiền & thời gian — bất biến)
1. **Tiền = số nguyên VND** (`bigint`), không số thực. Giá nằm trong bảng `app.plan` (mã, số tháng, giá); đơn hàng **chụp lại giá** lúc tạo — đổi giá sau không ảnh hưởng đơn cũ.
2. **Mã đơn duy nhất** (vd `CV7K3M9Q`, không chứa thông tin cá nhân) ghi trong nội dung chuyển khoản qua VietQR; đơn chờ thanh toán 24 giờ.
3. **Webhook ngân hàng** (SePay): xác thực khoá bí mật so sánh hằng thời gian; mã giao dịch ngân hàng `unique` → gửi lại 10 lần vẫn chỉ mở 1 lần (idempotent). Chỉ mở gói khi **đúng mã đơn VÀ số tiền ≥ giá đơn**; sai/thiếu tiền → hàng "cần xem" cho admin, không mở.
4. **Hết hạn theo lịch, giờ Việt Nam**: `hết hạn = bắt đầu + N tháng` tính bằng PostgreSQL theo múi `Asia/Ho_Chi_Minh` (31/1 + 1 tháng = 28/29/2; năm nhuận đúng). Gia hạn khi còn hạn **cộng nối tiếp** từ ngày hết hạn cũ, không mất ngày. Chỉ dùng **đồng hồ server/CSDL**, không tin đồng hồ máy học viên.
5. **Server kiểm quyền mỗi lần**: bài khoá được phục vụ qua API có kiểm `entitlement.expires_at > now()`; đúng giây hết hạn là khoá. Học viên thấy "Còn N ngày (hết hạn 23:59 dd/mm/yyyy)".
6. **Sổ cái chỉ thêm**: đơn, thanh toán, mở/gia hạn/thu hồi đều ghi `admin_audit`; admin cấp/thu hồi tay có lý do. Mọi ghi qua `api.*` SECURITY DEFINER (ADR-0006), có test SQL cho tháng cuối, năm nhuận, gia hạn nối tiếp, webhook lặp, sai tiền.

## Options
- **A. Khoá chỉ ở giao diện** (gói tĩnh vẫn công khai) — rẻ nhất, nhưng ai biết URL tải được hết nội dung trả phí. ✗
- **B. Gói trả phí phục vụ qua API có kiểm quyền + webhook SePay** — chọn: an toàn thật, tính tiền/thời gian trong một giao dịch CSDL; chi phí: ADR-0019, 3 bảng, ~6 `api.*`, endpoint gói có kiểm quyền. ✓
- **C. Cổng thanh toán (VNPay/MoMo)** — tự xác nhận chuẩn nhưng cần pháp nhân + phí ~1–2 %; để sau.

## Chia nhỏ (M)
1. `add-billing-core`: ADR-0019, bảng plan/order/payment/entitlement, `api.*` + test SQL (tiền, ngày).
2. `add-billing-checkout`: trang Mua gói (5 gói, QR VietQR, đếm ngược, tự chuyển "Đã mở" khi webhook tới), webhook SePay.
3. `add-content-gate`: 5 bài đầu mỗi góc miễn phí, phần sau qua API có kiểm quyền; badge "Còn N ngày"; admin xem đơn/cấp tay.

## Out of scope
Hoàn tiền tự động, hoá đơn VAT, cổng thẻ/ví, gói gia đình/lớp học.

## Owner needs
Tài khoản SePay (miễn phí) nối tài khoản ngân hàng nhận tiền; khoá webhook đặt vào biến môi trường (không vào repo).
