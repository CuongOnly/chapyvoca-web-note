# WORKFLOW — Mỗi yêu cầu đi qua 8 bước (giống nhau cho Claude Code, Codex, Antigravity)

> Bạn chỉ cần viết yêu cầu. Agent tự chạy skill `cp-do`. Gọi tay: Claude Code / Antigravity `/cp-do <yêu cầu>`, Codex `$cp-do <yêu cầu>`.
> Quyết định: ADR-0008. Skill nằm ở `.rulesync/skills/cp-*` và được phát cho cả 3 công cụ.

## 1. Tám bước
| # | Bước | Skill | Đọc gì (tối đa) | Ghi ra file | Cổng chặn |
|---|---|---|---|---|---|
| 0 | Tiếp nhận, phân loại S/M/L | `cp-do` | AGENTS.md, STATE.md, `spec:list` | — | — |
| 1 | **Phương án** (2–3 cách, chọn 1) | `cp-plan` | 2 spec + `repo:map` | `proposal.md` | L hoặc đụng contract/tài khoản/DB → hỏi bạn duyệt |
| 2 | **Thiết kế** (interface, kiểm tra dùng lại, danh sách file) | `cp-design` | phần đầu các file liên quan | `design.md`, `tasks.md`, spec delta | `spec:validate` xanh |
| 3 | **Test trước** | `cp-test` (subagent rẻ) | spec + interface | file test đang đỏ | đỏ đúng lý do |
| 4 | **Code** | `cp-build` | chỉ file trong "Files" | code, tick tasks | check từng nhóm việc |
| 5 | **Kiểm tra** | `cp-verify` | — | bằng chứng trong tasks.md | `pnpm check`, spec, agents, (conformance/db/media/ảnh chụp) |
| 6 | **Duyệt độc lập** | `cp-review` | chỉ diff | kết quả duyệt | không còn BLOCK |
| 7 | **Hoàn tất & ghi nhận** | `cp-ship` | — | archive, STATE, LESSONS, commit | — |

Cỡ việc: **S** (≤ 2 file, không đụng phần nhạy cảm) chạy 4 → 5 → 7 · **M** chạy đủ, tự đi tiếp sau bước 2 · **L** tách thành nhiều M, dừng chờ duyệt sau bước 1.

## 2. Vì sao tiết kiệm token mà vẫn chắc
1. **Mỗi bước một lượt, kết quả nằm trong file.** Bước sau đọc `proposal/design/tasks.md`, không đọc lịch sử chat → được `/clear` hoặc mở phiên mới (kể cả đổi sang Codex/Antigravity) giữa các bước.
2. **Thang đọc rẻ → đắt:** phần đầu file (10 dòng) → `pnpm repo:map` (chỉ chữ ký) → đúng đoạn dòng cần sửa. Không đọc cả thư mục.
3. **Việc cơ học không tốn mô hình mạnh:** khung sinh bằng `pnpm new …` (0 token); test do subagent `test-writer` (model rẻ) viết.
4. **Đầu ra gọn:** trả diff/tóm tắt; lỗi chỉ dán 20–30 dòng cuối; Vitest dùng reporter `dot`.
5. **Tiền tố ổn định cho cache:** AGENTS.md ít thay đổi; thứ hay đổi nằm ở STATE.md và change folder.
6. **Dừng sớm:** cùng lỗi 2 lần → `systematic-debugging` + LESSONS; 3 lần → dừng, ghi LESSONS, hỏi bạn.

## 3. Nhật ký bước (để tiếp tục ở công cụ khác)
Mỗi `tasks.md` có mục **Phase log**:
```
## Phase log
- [x] plan · 2026-11-04 · chọn phương án B (dùng lại particle-pool)
- [x] design · 2026-11-04 · 7 file, 3 interface mới
- [ ] test
```
Agent nào nhận việc chỉ cần đọc Phase log và làm bước kế tiếp.

## 4. Ví dụ
Bạn viết: "Thêm game Đèn pha (Radar Spotlight) cho lớp 3–5."
→ `cp-do`: cỡ M → `cp-plan`: change `add-radar-spotlight`, 3 phương án (DOM+GSAP / canvas / SVG), chọn DOM+GSAP
→ `cp-design`: dùng `_template`, `ui/stage/student-chip`, `motion/presets`, `fx/particle-pool`; Files = 8 file
→ `cp-test`: conformance + test "đèn pha luôn dừng ở người đã được chọn" → `cp-build`: `pnpm new game radar-spotlight`, viết logic + scene
→ `cp-verify` → `cp-review` (perf-reviewer) → `cp-ship`.
