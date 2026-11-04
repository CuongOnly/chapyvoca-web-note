# 04-database — Các phase database

Mã SQL ở `05-source/database` (đánh số theo thứ tự chạy, mỗi đối tượng một file). Quy tắc: ADR-0006.

| Phase | Mục tiêu | Change | Trạng thái |
|---|---|---|---|
| `10-D0-roles-schema` | Vai trò, schema, bảng, RLS FORCE, append-only | db-data-layer | bản nháp đã chạy 15/15 |
| `20-D1-api-views` | Hàm api.* và view report.* cho mọi hành động | db-data-layer | bản nháp đã chạy 15/15 |
| `30-D2-auth-tables` | Bảng Better Auth (schema auth) + liên kết user ↔ trường/lớp | server-auth | chưa bắt đầu |
| `40-D3-retention-scale` | Xóa cuối học kỳ, phân vùng events theo tháng, chỉ mục | (chưa tạo) | giai đoạn 3 |
| `50-D4-backup-ops` | Sao lưu mã hóa, khôi phục thử mỗi học kỳ, giám sát | (chưa tạo) | giai đoạn 3 |

Mỗi phase là một thư mục con có `PHASE.md` (mục tiêu, điều kiện vào/ra). Chi tiết công việc nằm trong OpenSpec change, không chép ở đây.
