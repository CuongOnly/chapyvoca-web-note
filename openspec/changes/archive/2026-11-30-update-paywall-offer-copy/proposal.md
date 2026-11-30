# Đề xuất

## Lý do

Trang mua gói đang dùng câu trạng thái chờ thanh toán dài. Gói 1 tháng cần có mức giảm rõ ràng 30%, và số tiền tạo đơn phải khớp với mức giá được hiển thị.

## Thay đổi

- Đổi trạng thái thanh toán sang “Đang xử lý” và cập nhật nội dung tiếng Anh tương ứng.
- Đặt giá gói 1 tháng ở mức 62.300₫, tức giảm 30% từ 89.000₫; áp dụng mức này cho mọi học viên và bỏ giá lần đầu 49.000₫ của gói này.
- Bổ sung kiểm thử hồi quy cho nội dung trạng thái, giá gói, đơn mua và thanh toán.

## Phạm vi đặc tả

### Khả năng mới

Không có.

### Khả năng thay đổi

- `paywall`: quy định giá ưu đãi gói 1 tháng và trạng thái xử lý thanh toán hiển thị cho học viên.

## Tác động

Thêm migration dữ liệu gói cước, cập nhật kiểm thử SQL và nội dung i18n trên giao diện mua gói. API hiện tại đã chuyển giá và không cần đổi hợp đồng hoặc thêm dependency.

## Phương án

- **Đã chọn — Cập nhật giá chuẩn có thẩm quyền thành 62.300₫ và bỏ giá lần đầu riêng cho gói 1 tháng.** Số tiền thu, giá hiển thị và mức giảm 30% thống nhất cho mọi học viên; tái sử dụng luồng billing hiện có.
- Chỉ đổi nhãn giảm giá mà không đổi giá tạo đơn. Nhanh nhưng khách có thể bị thu số tiền khác với giá quảng bá.
- Thêm cơ chế khuyến mãi riêng. Linh hoạt hơn nhưng thêm cấu hình và logic không cần thiết cho một mức giá.

## Ngoài phạm vi

Không thay đổi các gói khác, nhà cung cấp thanh toán, quyền tài khoản hoặc mô hình giá tổng thể.
