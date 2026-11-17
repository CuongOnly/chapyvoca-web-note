# Đề xuất

## Lý do

Hiện tại mức giảm của các gói chỉ do dữ liệu phía máy chủ quyết định, nên admin không thể tự điều chỉnh khi cần đổi giá. Cần cấu hình mức giảm riêng cho từng gói mà vẫn giữ giá hiển thị, giá tạo đơn và nhật ký quản trị nhất quán.

## Thay đổi

- Thêm mục quản lý giá các gói trong console `/admin`, cho phép đặt mức giảm riêng cho từng gói.
- Lưu và kiểm tra mức giảm phía máy chủ; giá bán được tính từ giá niêm yết, cập nhật ngay cho các đơn mới.
- Chỉ `platform_admin` được thay đổi giá; mỗi lần đổi được ghi người thực hiện và thời điểm vào nhật ký quản trị.
- Các đơn đã tạo giữ nguyên số tiền đã chụp.

## Phạm vi đặc tả

### Khả năng mới

Không có.

### Khả năng thay đổi

- `admin-console`: bổ sung quản lý giá gói, kiểm quyền, kiểm dữ liệu và ghi nhật ký.
- `paywall`: các gói công khai và đơn mới dùng giá được cấu hình theo từng gói.

## Tác động

Console admin, endpoint admin mới, schema Zod, migration và kiểm thử cơ sở dữ liệu; trang mua gói tiếp tục dùng API hiện có. Không thay đổi `05-source/shared/contracts` và không thêm dependency.

## Phương án

- **Đề xuất — Admin đặt phần trăm giảm nguyên 0–99 cho từng gói; máy chủ tính giá bán từ giá niêm yết, làm tròn đến đồng gần nhất, từ chối giá dưới 1.000₫, ghi nhật ký và áp dụng cho đơn mới.** Tái sử dụng bảng gói, luồng billing và audit hiện có; mức 0% khôi phục giá niêm yết.
- Admin nhập trực tiếp giá cuối cùng, còn giao diện tự suy ra phần trăm. Ít logic tính toán hơn nhưng không đáp ứng cấu hình phần trăm trực tiếp và dễ gây hiểu nhầm khi giá niêm yết đổi.
- Lưu phần trăm ở cấu hình giao diện rồi tính tại trình duyệt. Làm nhanh nhưng không bảo đảm số tiền đơn khớp, nên không phù hợp với thanh toán.

## Ngoài phạm vi

Không thêm mã giảm giá, lịch khuyến mãi, thay đổi giá đã chụp trong đơn cũ hoặc cho phép giáo viên sửa giá.
