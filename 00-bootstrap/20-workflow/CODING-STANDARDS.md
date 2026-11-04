# CODING STANDARDS — Quy tắc xây dựng

> **Nguồn duy nhất cho luật viết code: `01-design/80-standards/`** (CC, TS, SQL, SEC, ALG, UX, MOB).
> Kích thước file/hàm → CC-02 · domain thuần → CC-04 · luật game → `05-source/frontend/games/AGENTS.md` · test → `06-testing/10-strategy/TESTING.md` · log/lỗi → CC-08, SEC-23.
> File này chỉ còn công cụ, git và i18n.

> Tư duy: **hợp đồng + test + công cụ tự động** thay cho "AI đọc lại code". Càng nhiều thứ máy kiểm được, càng ít token và ít sai sót.

## 1. Công cụ cố định

| Việc | Công cụ |
|---|---|
| Monorepo/build | pnpm workspaces + Turborepo |
| Ngôn ngữ | TypeScript `strict`, `noUncheckedIndexedAccess`, `exactOptionalPropertyTypes` |
| Lint/format | ESLint (flat config) + Prettier |
| Ranh giới gói | `dependency-cruiser` (luật trong `.dependency-cruiser.cjs`) |
| Test | Vitest (unit), fast-check (property), Playwright (e2e + perf) |
| Ngân sách | `size-limit`, script `assets:budget` |
| Bí mật | `gitleaks` (pre-commit) |
| Lỗ hổng/giấy phép | quét lockfile (`pnpm audit` hoặc OSV-Scanner) + `license-checker` với allowlist |

Một lệnh duy nhất cho người và AI: **`pnpm check`** = typecheck + lint + boundaries + unit + size. Chưa xanh thì chưa "xong".

## 6. Git và review

- Một nhiệm vụ = một nhánh/worktree = một PR nhỏ. Conventional Commits (`feat(domain): …`).
- Quyết định kiến trúc → `01-design/10-architecture/decisions/ADR-NNNN-*.md` (bối cảnh, lựa chọn, hệ quả).
- **Người/AI viết không phải người/AI duyệt.** Mã do công cụ A viết thì công cụ B hoặc người duyệt theo checklist bảo mật + hiệu năng.
- Definition of Done: `pnpm check` xanh · test mới · ngân sách đạt · `00-bootstrap/STATE.md` cập nhật ≤ 3 dòng · không TODO không có issue.

## 7. i18n và nội dung

- Khóa dịch dạng `game.wheel.title`; mặc định `vi`, hỗ trợ `en` sau. Không nối chuỗi để tạo câu (khó dịch).
- Nội dung môn học gắn nhãn 2 cấp: `subject` → `topic` (ví dụ `chemistry` → `acids-bases`), vì ở THCS Lý/Hóa/Sinh nằm trong môn tích hợp Khoa học tự nhiên — kiểm tra theo chương trình trường.

