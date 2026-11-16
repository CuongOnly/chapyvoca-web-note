# harden-billing — nâng cấp bảo mật thanh toán (size M)

## Why
Chủ dự án (2026-11-15): "phần giao dịch bảo mật cao thì tăng cấp bảo mật". Sau billing-core còn hai điểm yếu:
(1) vai trò `classplay_app` gọi được `api.begin_service_request` → lỗi ở chỗ khác của app có thể giả giao dịch;
(2) lộ khoá webhook = giả được thanh toán.

## Options
- A. Chỉ thêm HMAC — SePay có HMAC nhưng tài liệu chưa rõ header/thuật toán; vẫn chỉ một lớp. ✗
- **B. Ba lớp độc lập** — chọn ✓:
  1. vai trò CSDL riêng `classplay_billing` (DUY NHẤT được EXECUTE hàm ghi giao dịch; app bị thu quyền);
  2. đối chiếu từng giao dịch với API SePay (`/transactions/details/{id}`: tồn tại, đúng chiều, đúng số tiền, đúng nội dung) trước khi ghi — lộ khoá webhook cũng không giả được tiền; API lỗi → 503 để SePay gửi lại;
  3. danh sách IP nguồn SePay (tuỳ chọn, `SEPAY_ALLOWED_IPS`).
- C. Chỉ đối soát định kỳ, không mở gói tức thì — an toàn nhưng người mua phải chờ. ✗

## Out of scope
Trang admin Thanh toán (add-billing-admin), trang Mua gói, khoá nội dung.

## Owner
`pnpm db:apply --roles` (tạo `classplay_billing`), `pnpm db:setup-env` (mật khẩu + `BILLING_DATABASE_URL`), đặt `BILLING_DATABASE_URL` + `SEPAY_API_TOKEN` trên Render.
