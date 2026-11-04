# 03-frontend — Các phase frontend

Frontend = app giáo viên (`05-source/frontend/app-classroom`), các package `frontend/*` và game.

| Phase | Mục tiêu | Change | Trạng thái |
|---|---|---|---|
| `10-F0-shell-tokens` | Vite + React shell, token, theme lớp 1–2, router /console /stage | host-shell, ui-core | chưa bắt đầu |
| `20-F1-engine-host` | engine-kit (scope, motion, fx, quality), GameHost, conformance | engine-core, testing-kit | chưa bắt đầu |
| `30-F2-first-games` | Magic Wheel, Radar Spotlight, Alchemist Match | game-magic-wheel, … | chưa bắt đầu |
| `40-F3-teacher-features` | Điểm danh, nhập danh sách, ngân hàng câu hỏi, bảng điểm, lesson-run | content-import, turn-flow | chưa bắt đầu |
| `50-F4-pwa-media` | PWA offline, AudioManager, media pipeline | engine-audio | chưa bắt đầu |
| `60-F5-online-sync` | Đăng nhập, outbox đồng bộ, báo cáo | sync-v1, server-auth | giai đoạn 3 |

Mỗi phase là một thư mục con có `PHASE.md` (mục tiêu, điều kiện vào/ra). Chi tiết công việc nằm trong OpenSpec change, không chép ở đây.

## Thứ tự ưu tiên theo giá trị cho người dùng (bản chốt 2026-11-04)
1. **Bản đầu (8–10 tuần):** F0 → F1 → F2 (2–3 game) + F11 có tiết trong 2 phút + F12 bằng chứng công bằng + F15 tiết thao giảng
   + F18 giơ tay tối giản + F19 tay cầm điện thoại. Thí điểm 5–10 lớp.
2. **Trước cuối học kỳ:** F13 nháp nhận xét.
3. **Học kỳ sau:** F14 phiếu ra lớp + ôn tự động → F16 bản tin phụ huynh (trường/trung tâm trả phí) → F17 thư viện cộng đồng.
Chỉ số chính: số lớp dùng ≥ 2 tiết/tuần liên tục 4 tuần. Quy chuẩn thao tác: UX-01…07, MOB-01…12.
