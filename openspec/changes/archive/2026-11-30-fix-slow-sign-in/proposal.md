# fix-slow-sign-in — đăng nhập Google chậm, quay lại web không nhận tài khoản cũ, trang học treo

Size: M (app-classroom + 1 khoá preferences). Chủ dự án báo 2026-11-29 trên chapyvoca.io.vn.

## Nguyên nhân
- API trên Render gói miễn phí ngủ sau 15 phút; lần gọi đầu chờ 30–60 s (DEPLOY-RUNBOOK §5.6).
- Mở lại trang: trình duyệt CHỜ máy chủ xác nhận phiên (8 s rồi thử lại nền) mới biết là học viên → trong lúc đó bị coi là "khách tạm" / trang học treo ở "đang kiểm tra" → cảm giác "không nhận lại tài khoản Google cũ".
- Nút Đăng nhập Google: gọi máy chủ không giới hạn; máy chủ ngủ → proxy 502/504 → báo lỗi, phải bấm lại.

## Options
- **A. Nhận lại học viên ngay từ bản tóm tắt an toàn + tự thử lại đăng nhập khi máy chủ đang thức dậy** — chọn: chỉ trình duyệt, máy chủ vẫn quyết định quyền (mọi API vẫn kiểm phiên), không đổi luật phiên.
- B. Giữ máy chủ thức (pinger 10 phút / gói Render trả phí): hết chậm tận gốc nhưng là dịch vụ ngoài / chi phí → khuyến nghị cho chủ dự án, không tự bật.
- C. Kéo dài phiên 7 → 30 ngày: đổi chính sách cho cả giáo viên/quản trị → không làm.

## What
- `app/account-snapshot.ts`: preferences `learnerSnap` (tên Google, ảnh https, đã liên kết, hồ sơ học — KHÔNG email/token), kiểm từng trường khi đọc lại.
- `app/account.ts`: lần trước là học viên + có bản tóm tắt → hiện học viên ngay; máy chủ không trả lời → GIỮ học viên (không đá ra); 401/403 → khách + xoá; đăng xuất → xoá; lưu hồ sơ → cập nhật; đồng bộ XP/tiến độ/hiện diện chỉ bật sau khi máy chủ xác nhận. Đăng nhập Google: lỗi 0/502/503/504 → thử lại 3 lần, cách 3 s.

## Out of scope
Pinger giữ máy chủ thức, đổi gói Render, đổi thời hạn phiên.
