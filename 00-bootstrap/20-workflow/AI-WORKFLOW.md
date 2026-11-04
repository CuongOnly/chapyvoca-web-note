# AI WORKFLOW — Phối hợp Claude Code, Codex, Antigravity, DeepSeek

> Kết luận chính: **không có cách để AI "hiểu thay đổi mà không đọc code"**. Cái làm được là *giảm thứ phải đọc* bằng hợp đồng nhỏ, test, git và công cụ tra cứu theo ký hiệu. Dưới đây là cách làm có kiểm chứng.

## 1. Sáu lớp ngữ cảnh (rẻ → đắt)

| Lớp | Cái gì | Ghi chú |
|---|---|---|
| 1 | `.rulesync/` (nguồn duy nhất) → `pnpm agents:sync` sinh `AGENTS.md` (Codex, Antigravity), `CLAUDE.md` + `.claude/` (Claude Code), `.agents/`, `.codex/`, `.antigravity/` | **Không sửa tay file sinh ra**; CI chạy `pnpm agents:check`. Antigravity cắt mỗi file rule ở 24.000 byte và gộp rule luôn-bật trong ~20.000 token (theo tài liệu rulesync). Xem ADR-0003. |
| 2 | `AGENTS.md` lồng theo package (`05-source/shared/domain/AGENTS.md`…) | Chỉ nạp khi làm việc trong thư mục đó (Codex: gần nhất thắng). |
| 3 | **Contract + type + test** | `contracts/game-plugin.ts`, Zod schema, conformance suite. Đây là "trí nhớ" đáng tin nhất vì máy kiểm được. |
| 4 | `openspec/specs/` (hệ thống đang làm gì) + `00-bootstrap/STATE.md` ≤ 60 dòng + `00-bootstrap/LESSONS.md` (cách đã thử thất bại) + `01-design/10-architecture/decisions/ADR-*.md` | Người duyệt; agent chỉ thêm ≤ 3 dòng/nhiệm vụ. Không để agent tự viết dài. |
| 5 | **Git là nguồn sự thật:** `git log --oneline -20`, `git diff main --stat` khi cần | Không tự động ghi file trong hook commit (làm bẩn cây làm việc, dễ lặp). |
| 6 | **Repo map theo yêu cầu:** `pnpm repo:map` in danh sách export + chữ ký (không thân hàm) | Viết bằng `ts-morph`; không commit kết quả. Khi repo lớn, thêm công cụ ký hiệu (Serena, §5). |

## 2. Phân công (bản chốt)

**Claude Code làm toàn bộ quy trình 8 bước** (WORKFLOW.md). Codex và Antigravity dùng khi bạn muốn gõ yêu cầu ở đó, hoặc làm
**người duyệt độc lập** ở bước `cp-review` (người/công cụ viết không tự duyệt). Cả ba đọc cùng luật và skill do rulesync sinh ra.
Việc cơ học (test, dữ liệu giả, chuỗi i18n) giao subagent `test-writer` dùng model rẻ.

## 3. Quy trình mỗi nhiệm vụ

Nguồn duy nhất: **WORKFLOW.md** (8 bước, cỡ S/M/L, Phase log).

## 4. Thứ tự khởi động dự án

Theo các phase trong `02-backend`, `03-frontend`, `04-database`. Change đầu tiên luôn là `scaffold-monorepo`.

## 5. Công cụ hỗ trợ — hiện trạng đã kiểm

| Công cụ | Thật không? | Điều cần biết | Khuyến nghị |
|---|---|---|---|
| **Serena** (oraios/serena) | Có; MIT; ~25 nghìn sao | Máy chủ MCP truy cập mã **theo ký hiệu** qua language server (40+ ngôn ngữ). Chính tài liệu của Serena nói ít lợi khi chỉ sửa vài file nhỏ. | Thêm khi repo đã lớn. Ghim phiên bản, chạy trong container. |
| **rtk** (rtk-ai/rtk) | Có | Proxy CLI lọc đầu ra lệnh terminal; tác giả công bố giảm 60–90% (ước tính trên dự án cỡ vừa). Hỗ trợ hook cho Claude Code, Codex, Gemini CLI, Cursor…; chưa thấy Antigravity trong danh sách. | Thử, đo bằng `rtk gain`. Cài từ release/brew đã ghim; không dùng installer tải-rồi-chạy qua pipe. |
| **caveman** (JuliusBrussee/caveman) | Có | Giảm khoảng 65% token **đầu ra dạng văn xuôi** (22–87% tùy câu). Nhưng phần này chỉ là một phần nhỏ của phiên làm việc: các bài kiểm độc lập ghi nhận tiết kiệm cả phiên ~4–15%; không giảm token "suy nghĩ"; skill tự thêm ~1–1.5 nghìn token đầu vào mỗi lượt. | Tùy chọn. Quy tắc "chỉ trả diff" trong `AGENTS.md` đã gần đủ. |
| **BMAD-METHOD** | Có | Quy trình Agile nhiều agent, mạnh ở "story file". Module Game Dev Studio nhắm Unity/Unreal/Godot (bản cũ có pack Phaser); **không** nhắm game web. Nặng cho một người. | Mượn ý tưởng story file (mẫu trong `PROMPTS.md`); không cần cài. |
| **memsearch** (zilliztech) | Có; MIT | Bộ nhớ Markdown + chỉ mục Milvus, có plugin Claude Code/Codex/OpenCode; **tự ghi hội thoại**. | Chỉ khi cần; embedding chạy cục bộ; thư mục bộ nhớ ngoài Git. |
| Taskmaster (claude-task-master) | Chưa kiểm trong lần rà soát này | — | Đánh giá riêng nếu muốn. |
| **repolyze** (lirantal) | Có; Apache-2.0 | CLI chấm sức khỏe repo, xuất Markdown cho LLM | Dùng hằng tuần, phiên bản ghim. |
| **OpenRig** (mvschwarz) | Có; Apache-2.0 | Điều phối đội Claude Code + Codex qua tmux | Để sau khi có ≥ 3 game + CI ổn định. |
| **Foreman** (thruwire) | Có; MIT | Giám sát agent, worker Codex/OpenCode, API quyết định bên thứ ba | Không dùng (thêm bề mặt dữ liệu). |
| **Hindsight** / **Open Glean** | Có; MIT / Apache-2.0 | Bộ nhớ agent / workspace trên đám mây Hydra DB | Không dùng (trái §5 SECURITY). |
| Skill frontend (Emil, GSAP, Lottie, animate…) | Đã kiểm 2026-11-03 | Xem **ADR-0002** | Cài bằng `00-bootstrap/30-tools/install-skills.sh`. |

## 6. Điều **không** nên làm

- Hook `post-commit` tự ghi file vào repo (cây làm việc luôn bẩn, dễ vòng lặp). Dùng `repo:map` theo yêu cầu.
- Ba file "memory" 150 dòng cho agent tự cập nhật không ai duyệt → chúng lệch dần so với mã thật. Dùng `STATE.md` ngắn do người duyệt.
- Đưa cả repo cho mô hình rẻ. Đưa **một file mẫu + test thất bại**.
- Tin các con số "giảm 8–49 lần token" như cam kết: đó là số trong điều kiện đo của từng tác giả. Hãy đo trên chính repo của bạn.
- Cho agent đọc `.env`, dữ liệu học sinh thật, hoặc chạy lệnh cài đặt tải từ mạng.

## 7. Subagent dùng chung

Định nghĩa một lần trong `.rulesync/subagents/` (`test-writer`, `security-reviewer`, `perf-reviewer`); rulesync sinh ra
`.claude/agents/*.md`, `.codex/agents/*.toml`, `.agents/agents/*.md`. `test-writer` ghim model rẻ cho Claude Code.

## 8. Vệ sinh phiên làm việc

- Mở đầu mỗi phiên: "Đọc AGENTS.md và STATE.md, chạy `pnpm spec:list`; chưa đọc gì khác." Rồi giao **tên change**.
- Gặp lỗi dài: đưa **30 dòng cuối + lệnh tái hiện**, không dán toàn bộ log.
- Kết thúc phiên: dùng mẫu *Handoff* trong `PROMPTS.md`; người duyệt rồi mới vào `STATE.md`.
- Đổi công cụ giữa chừng: chuyển bằng **brief + branch**, không chuyển bằng lịch sử chat.
