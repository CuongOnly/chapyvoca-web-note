# add-kept-levels — học xong cấp trong thời gian có gói thì giữ mở cấp đó vĩnh viễn (+ bảng gói bật nhanh)

Size: **L** (bảng mới, `api.*` mới, đổi cổng nội dung trên máy chủ) → tách 2 thay đổi M. Chờ chủ dự án duyệt.

## Yêu cầu (chủ dự án, 2026-11-27)
1. Nút "mở nhanh các gói": bấm → bảng các gói + giá bật lên ngay; chọn một gói → vào thanh toán QR với gói đó chọn sẵn. Có ở mọi chỗ khoá, màn che và thanh đầu trang.
2. Trong thời gian gói còn hạn, cấp nào học xong 100% thì **giữ mở vĩnh viễn**, kể cả khi gói hết hạn. Cấp chưa xong quay về bản xem trước như cũ.

## Hiện trạng
- Hết gói → máy chủ (`get-zh-pack`) trả bản xem trước cho mọi cấp HSK 3+, kể cả cấp đã học xong.
- Tiến độ đã có trên máy chủ: `app.learner_progress` (đồng bộ từ máy học viên; "đã học" = trả lời đúng ≥ 1 lần).
- Cổng tiến độ (cấp kế tiếp mở khi cấp trước 100%) đã không khoá lại → không cần đổi.

## Options
- **A. Máy chủ tự xác nhận và ghi "cấp đã giữ"** — chọn. Học viên báo "xong HSK n" → máy chủ đọc dải id của cấp từ manifest, `api.learner_keep_level` kiểm: gói còn hạn NGAY LÚC ĐÓ + đếm mục đã học trong `app.learner_progress` = tổng của cấp → ghi `app.learner_kept_levels` (một lần). `get-zh-pack` và `get-my-access` đọc thêm danh sách này. Chi phí: 1 bảng, 1 `api.*`, 1 view, 1 endpoint + sửa 2 endpoint. Rủi ro: tiến độ do máy học viên gửi lên (có thể giả) — chấp nhận được vì chỉ ghi khi đang có gói trả phí, tức người đó đã xem được đủ nội dung.
- B. Trình duyệt tự nhớ cấp đã xong: rẻ, nhưng không an toàn (sửa localStorage là mở được) và mất khi đổi máy. Loại.
- C. Tặng thêm thời hạn gói thay vì giữ cấp: sai ý chủ dự án. Loại.

## Tách thay đổi
1. `add-quick-plans` (M, chỉ app-classroom): hộp thoại `QuickPlans` nạp lười danh sách gói, nút ở `BuyButton`, màn che, Chapy trêu, thanh đầu trang; `/mua-goi?plan=<code>` chọn sẵn gói. Không thêm thư viện.
2. `add-kept-levels` (M, dữ liệu + máy chủ + client):
   - SQL: `app.learner_kept_levels(user_id, hsk_level, kept_at, period_id)`, `api.learner_keep_level(p_level, p_ranges jsonb)` (SECURITY DEFINER, `assert_learner`, kiểm gói còn hạn, ≤ 40 dòng), `report.my_kept_levels`, test trong `90-tests/`.
   - Máy chủ: `learner/keep-level/{route,service,db}.ts`; `get-zh-pack` mở đủ khi cấp của tệp nằm trong danh sách giữ; `get-my-access` trả thêm `keptLevels`.
   - Client: khi một cấp đạt 100% và đang có gói → đồng bộ tiến độ rồi gọi keep-level; `useLevelAccess` coi cấp đã giữ là mở; Chapy chúc mừng "HSK n là của bạn mãi mãi".
   - security-reviewer bắt buộc (đụng quyền xem nội dung trả phí).

## Out of scope
Giữ từng nhóm chủ đề (chỉ giữ theo cấp HSK), hoàn tiền, đổi giá gói.

## Câu hỏi còn mở
- Cấp 7–9 (5 636 từ) cũng giữ theo 100% như các cấp khác? Mặc định: có.
