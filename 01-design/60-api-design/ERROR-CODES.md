# ERROR-CODES — Lỗi đổi ở MỘT chỗ (`backend/server/src/core/http/error-map.ts`)

| Nguồn | Mã | HTTP | Khóa i18n | Ý nghĩa |
|---|---|---|---|---|
| PostgreSQL | 42501 | 404 | `error.notFound` | Không thuộc trường/lớp của bạn (không tiết lộ tồn tại) |
| PostgreSQL | P0001 `positive_only` | 422 | `error.points.positiveOnly` | Điểm âm bị chặn |
| PostgreSQL | P0001 append-only | 409 | `error.events.appendOnly` | Không sửa/xóa sự kiện |
| PostgreSQL | 23514 | 422 | `error.validation` | Vi phạm ràng buộc dữ liệu |
| PostgreSQL | 22023 | 400 | `error.input.tooLarge` | Vượt giới hạn (80 dòng danh sách, 500 sự kiện) |
| Zod (contract) | — | 400 | `error.validation` | Body/params sai hình dạng |
| Auth | — | 401 / 429 | `error.auth.required` / `error.rateLimited` | Chưa đăng nhập / thử quá nhiều |
Frontend đổi khóa → câu tiếng Việt ở `frontend/api-client/src/http/error-map.ts`.
