# add-quick-plans — bảng gói bật nhanh (1/2 của add-kept-levels)

Size: M (chỉ app-classroom). Chủ dự án đã duyệt 2026-11-27.

## What
Nút "Mở khóa full 100%" (mọi chỗ khoá, màn che, Chapy trêu) và nút "Mua gói" trên thanh đầu trang mở một hộp thoại `<dialog>` liệt kê các gói (giá, giá gạch, giá/tháng, giá lần đầu nếu còn). Chọn gói → `/mua-goi?goi=<mã>`: trang mua đã có sẵn luồng tự tạo đơn cho gói đó (khách: đăng nhập Google rồi quay lại).

## Options
- **A. `<dialog>` gốc, nạp lười (chunk checkout), dùng lại `?goi=`** — chọn: không thư viện mới, không đổi máy chủ, shell chỉ thêm một nút nhỏ.
- B. Mua ngay trong hộp thoại (QR tại chỗ): nhân đôi luồng thanh toán — loại.

## Design
- `checkout/checkout-model.ts`: chuyển `priceOf`, `planName` (thuần) sang đây — dùng chung trang mua + hộp thoại.
- `checkout/plans-source.ts`: `usePlans` (chuyển từ checkout-page).
- `checkout/quick-plans.tsx`: `QuickPlans({ onClose })` — showModal, Esc/nền đóng, thẻ gói gọn, nút "Xem chi tiết" → `/mua-goi`.
- `shared/quick-plans-button.tsx`: `QuickPlansButton` — ẩn khi chưa mở bán hoặc đã có gói; `React.lazy` hộp thoại.
- `learn/learn-bits.tsx` `BuyButton` → `QuickPlansButton`; `site/site-header.tsx` thêm nút.
- Chuẩn: UX-01 (một hành động), WCAG (dialog có nhãn, Esc), MOB (thẻ 1 cột ≤ 480 px, nút ≥ 48 px), ngân sách shell ≤ 250 KB.

## Out of scope
Giữ cấp vĩnh viễn (thay đổi `add-kept-levels` riêng).
