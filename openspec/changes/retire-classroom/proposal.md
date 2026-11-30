# retire-classroom — đóng lớp học (giáo viên), bỏ Google Drive; ChapyVoca chỉ còn học + trò chơi cho người học

Size: L. Chủ dự án 2026-11-30: "bỏ việc sử dụng tính năng cho google driver, đóng tính năng lớp học … chỉ là trò chơi, không có lớp học, không có tác vụ cho giáo viên".

## Hiện trạng
- Lớp học: `/lop-hoc` (+ bí danh `/app`, `/console`, `/stage`), điều khiển điện thoại `/remote`, `/dieu-khien`; features attendance, class-roster, cloud-sync, lesson-recap, lesson-run, question-bank, remote-host; gói trò chơi lớp học games/* (magic-wheel, radar-spotlight, alchemist-match, picture-match); quản trị: tạo trường/giáo viên, mã ghi danh; máy chủ: module classes, sessions, reports, remote; bảng DB lớp học.
- Google Drive: chỉ dùng trong bảng thiết lập lớp học (sao lưu ảnh) — `features/drive-backup`, define `VITE_PUBLIC_DRIVE_CLIENT_ID`.
- Lối vào: thanh điều hướng, chân trang, nút "Bắt đầu" + dải giáo viên trang chủ, sơ đồ trang, SEO.

## Options
- **A. Đóng ở giao diện, xoá Drive (đề xuất, làm ngay):** bỏ mọi lối vào lớp học; `/lop-hoc`, `/remote`, `/dieu-khien`, `/app`, `/console`, `/stage` chuyển về `/tro-choi`; xoá route lớp học + remote + features lớp học + drive-backup khỏi app-classroom; trang quản trị ẩn mục trường/giáo viên/mã ghi danh. Máy chủ + DB lớp học giữ nguyên nhưng không còn giao diện gọi (đăng nhập giáo viên vẫn cần TOTP + máy chủ kiểm quyền). Rủi ro thấp, gói JS chính nhẹ đi.
- B. A + xoá tận gốc: gói trò chơi lớp học, module máy chủ classes/sessions/reports/remote, bảng DB lớp học (migration xoá dữ liệu): sạch nhất nhưng lớn, không đảo ngược được (mất dữ liệu lớp đã có), nhiều test/spec phải gỡ.
- C. Chỉ ẩn link: nhanh nhất nhưng code chết vẫn tải/duy trì, Drive vẫn còn — không đạt yêu cầu.

## Chọn
A trước (một thay đổi M); B để sau khi chạy ổn ≥ 2 tuần nếu chủ dự án muốn xoá hẳn.

## Out of scope
Xoá dữ liệu lớp học trong DB; đổi tài khoản giáo viên/quản trị hiện có.
