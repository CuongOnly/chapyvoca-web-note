# add-quick-plans — một nút "Mở full 100%" dùng lại trang Mua gói cũ (1/2 của add-kept-levels)

Size: S/M (chỉ app-classroom). Chủ dự án chốt 2026-11-27: "tận dụng các thiết kế cũ" — không làm hộp thoại gói mới.

## What
Một nút "Mở full 100%" dùng chung ở mọi chỗ khoá, màn che, lời Chapy trêu và thanh đầu trang → trang Mua gói cũ `/mua-goi` (chọn gói → QR SePay, gói mở toàn bộ theo thời hạn). Ẩn khi chưa mở bán gói hoặc đã có gói còn hạn.

## Options
- **A. Một nút → /mua-goi (thiết kế cũ)** — chọn theo chủ dự án; shell nhẹ.
- B. Hộp thoại bảng gói bật lên — đã làm thử, bỏ (chủ dự án muốn dùng thiết kế cũ; shell 249.8/250 KB).

## Files
`shared/buy-plan-button.tsx` (mới), `learn/learn-bits.tsx` (BuyButton dùng nút chung), `site/site-header.tsx` + `site/site.css` (nút đầu trang, ẩn ≤ 720 px), `i18n/{vi,en}.json` (`site.buy`), test `buy-plan-button.dom.test.ts`.

## Out of scope
Giữ cấp đã học xong sau khi gói hết hạn → `add-kept-levels`.
