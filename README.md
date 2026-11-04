# ClassPlay — bản đồ dự án

Nền tảng trò chơi học tập cho lớp học Việt Nam (giáo viên điều khiển, chạy offline). **Dự án bảo mật — không đưa lên kho công khai.**

| # | Lĩnh vực (file cha) | Quản lý gì |
|---|---|---|
| 00 | [00-bootstrap](00-bootstrap/README.md) | Khởi động chung: STATE, LESSONS, cài đặt, quy trình 8 bước, công cụ |
| 01 | [01-design](01-design/README.md) | Thiết kế chung FE + BE: kiến trúc, ADR, UI/UX, sư phạm, bảo mật, hiệu năng, API, repo tham khảo |
| 02 | [02-backend](02-backend/README.md) | Các phase backend B0–B5 |
| 03 | [03-frontend](03-frontend/README.md) | Các phase frontend F0–F5 |
| 04 | [04-database](04-database/README.md) | Các phase database D0–D4 |
| 05 | [05-source](05-source/README.md) | Mã nguồn: shared · frontend · backend · database |
| 06 | [06-testing](06-testing/README.md) | Chiến lược test, e2e, hiệu năng, dữ liệu test |
| 07 | [07-deployment](07-deployment/README.md) | Môi trường, CI/CD, Docker, phát hành, vận hành |
| 08 | [08-features](08-features/README.md) | Bản đồ tính năng → file FE/BE/DB (biết sửa chỗ này ảnh hưởng chỗ nào) |
| 09 | [09-docs](09-docs/INDEX.md) | Mục lục tự sinh mọi tài liệu |
| 10 | [10-other](10-other/README.md) | Giấy phép tài nguyên, lưu trữ |

Ở gốc (bắt buộc cho công cụ): `AGENTS.md`/`CLAUDE.md` (sinh từ `.rulesync/`), `openspec/` (spec + change đang làm), `.github/`, `package.json`.

## Bắt đầu
1. Làm theo [00-bootstrap/10-setup/SETUP.md](00-bootstrap/10-setup/SETUP.md).
2. Mở Claude Code, Codex hoặc Antigravity và gõ yêu cầu (hoặc `/cp-do …`, Codex `$cp-do …`). Agent tự chạy 8 bước:
   phương án → thiết kế → test → code → kiểm tra → duyệt → hoàn tất ([WORKFLOW](00-bootstrap/20-workflow/WORKFLOW.md)).
3. Việc đầu tiên nên giao: tiếp tục change `scaffold-monorepo`.

Ghi chú: phần pháp lý trong `01-design/40-security/SECURITY-PRIVACY.md` không phải tư vấn pháp lý.
