# 02-backend — Các phase backend

Máy chủ chỉ có ở giai đoạn 3 (tài khoản, nhiều thiết bị). Giai đoạn 1 chạy hoàn toàn trên máy giáo viên.

| Phase | Mục tiêu | Change | Trạng thái |
|---|---|---|---|
| `10-B0-server-skeleton` | Fastify + core/ (config, db, http, logger) chạy được, health OK | server-core | chưa bắt đầu |
| `20-B1-data-api` | Route cho classes/sessions/reports gọi đúng api.* / report.* | server-core | chưa bắt đầu |
| `30-B2-accounts` | Better Auth: giáo viên (TOTP), học sinh (PIN do GV cấp), giới hạn thử | server-auth | chưa bắt đầu |
| `40-B3-sync-reports` | Đồng bộ nhật ký từ máy GV, báo cáo tháng | sync-v1 | chưa bắt đầu |
| `50-B4-ingest` | Dịch vụ tách giáo án (MinerU) + trợ lý tạo đề có duyệt | (chưa tạo) | giai đoạn 2 |
| `60-B5-hardening` | Rate limit, giám sát, sao lưu, kiểm thử tải 40–50 thiết bị/phòng | (chưa tạo) | giai đoạn 3 |

Mỗi phase là một thư mục con có `PHASE.md` (mục tiêu, điều kiện vào/ra). Chi tiết công việc nằm trong OpenSpec change, không chép ở đây.
