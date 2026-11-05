# ARCHITECTURE — Kiến trúc phần mềm ClassPlay

> Mục tiêu: một bộ câu hỏi chuẩn hóa → nhiều trò chơi; chạy mượt trên thiết bị lớp học yếu; dữ liệu học sinh ở lại thiết bị.

## 1. Năm quyết định nền tảng

| # | Quyết định | Lý do ngắn |
|---|---|---|
| 1 | **PWA offline-first, local-first** (IndexedDB). Giai đoạn 1 không cần server. | Wi-Fi trường học không ổn định; chạy được cả khi mất mạng; không phải vận hành hạ tầng sớm. Tài khoản (S1) cần máy chủ → xem ADR-0004. |
| 2 | **Quyết định trước, diễn hoạt sau.** Kết quả ngẫu nhiên tính trong `domain`, ghi log, rồi mới đưa cho renderer. | Test được, kiểm toán được; hiệu ứng "cú lừa" không ảnh hưởng kết quả. |
| 3 | **Trò chơi là plugin** theo `GamePlugin` contract, tải lười (lazy). | AI/lập trình viên khác làm game mới chỉ cần đọc 1 file contract; một game lỗi không làm sập lớp học. |
| 4 | **Câu hỏi có kiểu (`QuestionKind`)**, game khai báo kiểu nó cần. | "Một bộ đề cho mọi game" chỉ đúng khi dữ liệu có cấu trúc phù hợp (ghép cặp, phân loại, sắp thứ tự…). |
| 5 | **Event log nối đuôi** (append-only) là nguồn sự thật cho lịch sử, điểm, báo cáo. | Undo, replay, đồng bộ đa thiết bị (giai đoạn 3), báo cáo tháng — đều suy ra từ log. |

## 2. Sơ đồ gói (monorepo pnpm + Turborepo)

> Bản đầy đủ và cập nhật (thêm `schemas`, `testing`, `api-client`, khuôn `_template`): **01-design/10-architecture/STRUCTURE.md**.

```
classplay/
├─ apps/
│  ├─ classroom/          PWA: /console (giáo viên) + /stage (chiếu lên bảng)
│  └─ server/             (giai đoạn 3) Node.js 24 + Fastify + Better Auth + PostgreSQL 18 (Drizzle) — ADR-0005
├─ packages/
│  ├─ contracts/          Kiểu + GamePlugin contract. Không import gì. ĐÓNG BĂNG.
│  ├─ domain/             Logic thuần: chọn học sinh, chấm điểm, state machine lượt chơi
│  ├─ content/            Import xlsx/csv/docx → Question (Zod), chạy trong Web Worker
│  ├─ storage/            Dexie adapter sau interface Repository
│  ├─ engine-kit/         Asset loader, AudioManager, QualityGovernor, helper render
│  └─ ui/                 Design tokens + component (xem DESIGN-SYSTEM.md)
├─ 05-source/frontend/games/
│  ├─ magic-wheel/  radar-spotlight/  alchemist-match/  hex-conquest/ ...
│  └─ _conformance/       Bộ test chung mọi game phải qua
├─ 06-testing/40-fixtures/synthetic/    Dữ liệu giả. CẤM dữ liệu học sinh thật.
└─ docs/                  Tài liệu này + decisions/ (ADR)
```

Quy tắc phụ thuộc nằm trong `AGENTS.md`; kiểm bằng `dependency-cruiser` trong CI.

## 3. Hai cửa sổ: Console và Stage

> **Thay bởi ADR-0014 (2026-11-04):** không còn cửa sổ Stage riêng. Trang `/lop-hoc` chứa cả thiết lập và vùng game; "Trình chiếu" = Fullscreen API trên vùng game. Phần dưới giữ lại để tham khảo lịch sử (điện thoại điều khiển F19 vẫn dùng stage-channel).

Máy giáo viên nối máy chiếu/bảng tương tác:

- **/stage** (cửa sổ chiếu): chỉ hiển thị thứ học sinh được phép thấy — tên hiển thị/nhân vật, câu hỏi, đếm ngược, hiệu ứng.
- **/console** (màn hình giáo viên): điểm danh, lịch sử gọi, thống kê, nút xác nhận đúng/sai, chế độ chọn người, ghi chú riêng tư.
- Đồng bộ bằng `BroadcastChannel` (cùng máy) — không cần mạng. Stage nhận `StudentPublic` (tên, avatar, tổ); **không** nhận token phiên hay ghi chú riêng.
- Vì sao quan trọng: tránh lộ điểm yếu/ghi chú của học sinh lên bảng, và tách logic điều khiển khỏi phần trình diễn nặng.

## 4. Mô hình dữ liệu lõi (rút gọn)

```ts
Student      { id, code, fullName, displayName, age?, avatarId, teamId? }   // S2: được hiện trên Stage
Account      { id, role: teacher|student|school_admin, login, secretHash, mfa?, classIds[] }   // S1: chỉ ở máy chủ
Attendance   { sessionId, studentId, present: boolean }
Question     // union theo kind: mcq | short | truefalse | pairs | sorting | ordering  (xem contracts)
QuestionSet  { id, title, subject, gradeBand, questionIds[] }
Session      { id, classId, subject, startedAt }
Event        { id, sessionId, seq, deviceId, at, type, payload }       // append-only
```

Loại sự kiện tối thiểu: `attendance.set`, `draw.made`, `question.shown`, `answer.judged`, `points.awarded`,
`shield.granted`, `shield.used`, `lifeline.used`, `override.applied`, `game.started`, `game.finished`.
Mọi bảng "lịch sử", "điểm tích lũy", "heat" đều là **view suy ra** từ event (có thể cache trong IndexedDB).

## 5. Luồng một lượt gọi tên (XState, trong `domain`)

```
idle ─► drawing ─► revealing ─► questionShown ─► answering ─► judged ─► explained ─► awarded ─► idle
          │                                          │
          │                                          └─ timeout ─► judged(timeout)
          └─ override (giáo viên bỏ qua / quay lại → ghi event override.applied)
```

- `drawing`: gọi `SelectionService.draw()` → có `DrawResult` ngay (quyết định xong).
- `revealing`: renderer phát hiệu ứng (vòng quay / đèn pha / bom) **dẫn tới** kết quả đã có.
- Chế độ "Đạn nảy / Cướp cờ": thêm các nhánh `rebound` trong state machine, không nằm trong renderer.

## 6. Plugin trò chơi

Chi tiết kiểu ở `05-source/shared/contracts/src/game-plugin.ts`.
Vòng đời: `register → host kiểm tra manifest → load() → mount(ctx) → start() ⇄ pause/resume → destroy()`.

Host (shell) chịu trách nhiệm: điểm danh, chọn người, cấp câu hỏi, ghi điểm, âm thanh, chất lượng hiển thị.
Game chỉ: dựng cảnh, nhận `ctx`, phát `GameEvent`, dọn dẹp khi `destroy()`.

Ghép game với bộ đề: host ẩn game nếu `manifest.requiresKinds` không được bộ đề đáp ứng, và nói rõ lý do cho giáo viên.

## 7. Ba tầng hiển thị

| Tầng | Công nghệ | Dùng cho | Quy tắc |
|---|---|---|---|
| A. DOM/CSS | CSS transform+opacity, WAAPI, GSAP timeline | Vòng quay, đèn pha, thẻ lật, bảng điểm, hexagon SVG | Mặc định. Không animate `top/left/width/height`. |
| B. Canvas/WebGL | Phaser 4 (tải lười) | Băng chuyền, bảo vệ thành trì, nhiều sprite + hạt | Chỉ khi có nhiều đối tượng chuyển động cùng lúc (khoảng >50). |
| C. Dự phòng | Ảnh tĩnh + chuyển động rất nhẹ | Máy yếu (tier `low`) hoặc `prefers-reduced-motion` | Mọi game phải có đường lui này. |

Không trộn A và B trong cùng vùng chiếu. React chỉ dựng shell; vòng lặp game nằm ngoài React.

## 8. Lưu trữ và đồng bộ

- Máy chủ (giai đoạn 3): PostgreSQL 18, Row-Level Security theo `school_id` (ENABLE + FORCE), bảng `events` chỉ thêm. Tầng dữ liệu viết bằng hàm/procedure/view: ghi qua `api.*`, đọc qua `report.*`, việc định kỳ qua `maint.*`; app không có quyền trên bảng (ADR-0006, change `db-data-layer`).
- Dexie schema có phiên bản + migration. Có `exportClass()` / `importClass()` (JSON) để sao lưu lớp học; không bắt buộc mã hóa (S2).
- Repository interface (`ClassRepo`, `EventRepo`, `QuestionRepo`) để giai đoạn 3 thay adapter mà không đụng domain.
- Đồng bộ giai đoạn 3: mỗi thiết bị có `deviceId` + `seq` tăng dần; hợp nhất event theo `(deviceId, seq)`; không ghi đè trạng thái.
- Tài khoản giáo viên và học sinh (S1) nằm ở máy chủ, theo SECURITY-PRIVACY §9. Học sinh không có email; giáo viên tạo và đặt lại PIN/mật khẩu hình.

## 9. Lộ trình và điều kiện hoàn thành

| Giai đoạn | Phạm vi | Xong khi |
|---|---|---|
| 0 (1–2 tuần) | Khảo sát thiết bị thực tế; spike hiệu năng (PERFORMANCE.md §1); ADR-0001 | Có bảng thiết bị mục tiêu + số đo FPS thực |
| 1 | Điểm danh, import câu hỏi, Magic Wheel có trạng thái, Radar Spotlight, Alchemist Match | Chạy offline trọn 1 tiết thử ở 1 lớp; qua conformance + perf smoke |
| 2 | Hex Conquest, Escape Room; trợ lý tạo đề AI (có duyệt tay) | Giáo viên tạo bộ đề từ giáo án trong vài phút; 0 câu đăng không qua duyệt |
| 3 | Game canvas nặng, đa thiết bị, báo cáo | DPIA hoàn tất; kiểm thử tải theo sĩ số lớp thật (40–50 thiết bị/phòng) |
