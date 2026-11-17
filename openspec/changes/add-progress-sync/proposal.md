# add-progress-sync — "đã học" theo tài khoản (size M)

## Why
Chủ dự án 2026-11-17 chọn "Đồng bộ lên tài khoản": từ đã trả lời đúng ở bất kỳ đâu phải vẫn là "đã học" khi học viên đổi máy / xoá dữ liệu trình duyệt.

## What changes
1. CSDL (V0006): bảng `app.learner_progress` (RLS chính chủ), hàm `api.learner_save_progress` (lô ≤ 500; gộp: số lần ôn / đúng lấy lớn nhất, trạng thái + lịch ôn + sao theo lần trả lời mới nhất; dòng sai bị bỏ), view `report.my_progress`.
2. API: `POST /api/learner/progress` (gửi lô), `GET /api/learner/progress` (kéo theo trang, khoá loại + mã mục, không offset).
3. Máy: `app/progress-sync.ts` — đăng nhập → kéo về và gộp (`progress-merge.ts`, cùng luật với CSDL), rồi gửi các mục trả lời sau mốc `progressSyncedAt` + mục vừa đổi sao; gom 3 s. Khách: không gửi gì.

## Impact
Triển khai: chạy `pnpm db:apply` trên Neon (V0006 + hàm + view) TRƯỚC khi máy chủ mới chạy.
