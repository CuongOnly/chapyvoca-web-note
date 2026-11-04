# 08-features — Bản đồ tính năng (dùng để biết sửa chỗ này ảnh hưởng chỗ nào)

| Mã | Tính năng | Frontend | Backend | Database |
|---|---|---|---|---|
| [F01](F01-attendance/FEATURE.md) | Điểm danh | features/attendance | — | — |
| [F02](F02-roster-import/FEATURE.md) | Nhập danh sách lớp | features/roster-import · endpoints/classes/import-roster | modules/classes/import-roster | api.import_roster |
| [F03](F03-question-bank/FEATURE.md) | Ngân hàng câu hỏi | features/question-bank | — | — |
| [F04](F04-lesson-run/FEATURE.md) | Chạy tiết học | features/lesson-run · endpoints/sessions/start-session, sync-events | modules/sessions/start-session, sync-events | api.start_session, api.sync_events |
| [F05](F05-scoreboard/FEATURE.md) | Bảng điểm tổ | features/scoreboard · endpoints/sessions/award-points, undo-event | modules/sessions/award-points, undo-event | api.award_points, api.undo_event, report.team_totals |
| [F06](F06-audio-controls/FEATURE.md) | Âm thanh, yên tĩnh, tắt tiếng | features/audio-controls · engine-kit/audio | — | — |
| [F07](F07-magic-wheel/FEATURE.md) | Game Vòng quay | games/magic-wheel | — | — |
| [F08](F08-accounts/FEATURE.md) | Tài khoản GV/HS | features/sign-in · endpoints/auth/* | core/auth/* | schema auth (Better Auth) |
| [F09](F09-sync/FEATURE.md) | Đồng bộ nhiều thiết bị | api-client/sync/* | modules/sessions/sync-events | api.sync_events |
| [F10](F10-class-reports/FEATURE.md) | Báo cáo lớp | features/class-reports · endpoints/reports/* | modules/reports/* | report.* |
| [F11](F11-quick-lesson/FEATURE.md) | Có tiết học trong 2 phút (thư viện theo bộ sách, dán từ Word, nhập danh sách vnEdu/SMAS) | features/question-bank, roster-import | — | — |
| [F12](F12-participation-evidence/FEATURE.md) | Bằng chứng công bằng: ai chưa được gọi, bản đồ nhiệt tham gia | features/scoreboard, lesson-recap | modules/reports/get-student-calls | report.student_calls |
| [F13](F13-comment-drafts/FEATURE.md) | Nháp nhận xét cuối kỳ từ dữ liệu (TT27/TT22), xuất Excel | features/comment-drafts (planned) | — | report.* (planned) |
| [F14](F14-mastery-exit-ticket/FEATURE.md) | Phiếu ra lớp 3 câu, mức nắm bài theo chủ đề, ôn tự động Leitner | features/exit-ticket (planned) | — | — |
| [F15](F15-demo-lesson/FEATURE.md) | Mẫu tiết thao giảng + phụ lục trò chơi xuất Word | features/demo-lesson (planned) | — | — |
| [F16](F16-parent-digest/FEATURE.md) | Bản tin tuần cho phụ huynh (có đồng ý), chia sẻ Zalo | features/parent-digest (planned) | modules/reports/* | report.* |
| [F17](F17-community-library/FEATURE.md) | Thư viện gói trò chơi của giáo viên (miễn phí trước, chợ sau) | features/library (planned) | modules/library (planned) | api.* (planned) |
| [F18](F18-volunteer-answers/FEATURE.md) | Giơ tay tối giản: bút trình chiếu Next/Back, 1 chạm ô tên, tổng kết 30 giây | features/volunteer-tiles, lesson-recap, routes/remote/clicker-keys | — | — |
| [F19](F19-phone-remote/FEATURE.md) | Tay cầm điện thoại cho giáo viên, chạy trên mọi điện thoại | routes/remote/* | — | — |

Tính năng mới: thêm thư mục `Fxx-<tên>/FEATURE.md` trong bước `cp-design`.
