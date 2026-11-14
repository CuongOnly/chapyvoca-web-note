# Proposal

## Why

Người dùng cần hoàn thiện trọn vẹn 3 phần của đăng nhập Google:
1. Kết nối và kiểm tra cấu hình Google OAuth thực tế (local + production `chapyvoca.io.vn` qua Vercel/Render).
2. Cho phép tạo tài khoản mới và liên kết tài khoản học viên (`learner`) với Google (cùng email đã xác thực trên Google), đồng thời hiển thị trạng thái đã liên kết Google trong hồ sơ mà vẫn giữ nguyên tường chắn TOTP cho giáo viên/quản trị.
3. Đặt nút đăng nhập / tạo tài khoản bằng Google ngay trên thanh đầu trang (`SiteHeader`) và khu vực tài khoản để người học đăng nhập một chạm từ bất kỳ trang nào và quay lại đúng trang đang mở.

## What Changes

- **Phần 1 — Kiểm tra & kết nối Google OAuth (`check-google-auth`):**
  - Thêm công cụ CLI `pnpm auth:check` kiểm tra bộ biến môi trường Google OAuth (`GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET`, `PUBLIC_URL`, `ALLOWED_ORIGINS`, `BETTER_AUTH_SECRET`, `AUTH_DATABASE_URL`) và in chính xác Authorized JavaScript Origin + Redirect URI (`<PUBLIC_URL>/api/auth/callback/google`) cần khai báo trên Google Cloud Console mà không lộ giá trị bí mật (SEC-10, SEC-11).
- **Phần 2 — Tạo tài khoản & liên kết tài khoản học viên với Google:**
  - Bật `accountLinking: { enabled: true, trustedProviders: ["google"], allowDifferentEmails: false }` trong Better Auth (`better-auth.ts`).
  - Giữ nguyên `guardAccountCreate` và `guardSessionCreate` (`social-guard.ts`): chỉ vai trò `learner` được tạo phiên hoặc liên kết qua Google; tài khoản `teacher`, `school_admin`, `platform_admin` luôn bị từ chối để không bao giờ bỏ qua TOTP MFA (`openspec/specs/accounts/spec.md`).
  - Bổ sung trường `googleLinked: boolean` trong phản hồi `GET /api/learner/profile` (đọc từ bảng `auth.account` có `providerId = 'google'`, không lộ email/token — SEC-01) và hiển thị huy hiệu "Đã liên kết Google" (hoặc nút "Liên kết với Google" nếu chưa gắn) trên `/ca-nhan`.
- **Phần 3 — Đăng nhập Google một chạm trên toàn ứng dụng:**
  - Trên `SiteHeader` và trang `/hoi-dap` (khi ở trạng thái khách `guest`): thêm nút đăng nhập nhanh với Google kèm đường dẫn quay lại trang hiện tại (`startGoogleSignIn(location.pathname)`), chỉ cho phép đường dẫn nội bộ bắt đầu bằng `/` (chống open-redirect).

## Options

1. **Better Auth `accountLinking` (`trustedProviders: ["google"]`) + giữ `social-guard` cho vai trò đặc quyền + nút Google một chạm trên Header (chọn):** Tận dụng 100% cơ chế liên kết của Better Auth, không thêm thư viện, đảm bảo tài khoản giáo viên/quản trị không bao giờ bị chiếm quyền hay bỏ qua TOTP.
2. **Tự viết bảng và API liên kết Google riêng trong schema `app`:** Tốn thêm hàm SQL và endpoint nhưng trùng lặp với bảng `auth.account` sẵn có của Better Auth. Loại.
3. **Cho phép cả tài khoản giáo viên/quản trị liên kết và đăng nhập Google:** Vi phạm quy tắc bắt buộc TOTP MFA của `openspec/specs/accounts/spec.md` và ADR-0017. Loại.

## Delivery Phases (tách làm 2 change cỡ M)

1. **`add-google-account-linking` (change này):** Công cụ `pnpm auth:check`, bật liên kết Google cho `learner` trong Better Auth (có kiểm tra bảo mật), trạng thái `googleLinked` trong hồ sơ `/ca-nhan`, và nút đăng nhập Google một chạm trên đầu trang + quay lại trang đang đứng.
2. **Cấu hình khóa thật trên môi trường chạy:** Chạy `pnpm auth:check`, điền `GOOGLE_CLIENT_ID` / `GOOGLE_CLIENT_SECRET` vào `.env` (local) và Render Dashboard (production).

## Out of scope

- Bỏ TOTP MFA hoặc cho phép giáo viên/quản trị đăng nhập qua Google.
- Tự động liên kết hai tài khoản có địa chỉ email khác nhau (`allowDifferentEmails` luôn `false`).

