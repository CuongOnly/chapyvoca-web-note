# add-release-repo — GitHub bản chạy web chỉ chứa file cần để build + chạy

Size: S (một công cụ + test + tài liệu). Chủ dự án 2026-11-30 chọn "repo riêng cho bản chạy web".

## Why
Chủ dự án không muốn file test, kế hoạch (.md), tài liệu, cấu hình AI nằm trên GitHub mà web triển khai; nhưng các file đó vẫn cần trong repo phát triển (CI, quy trình, bảo vệ khỏi lỗi).

## Options
- **A. Repo riêng cho bản chạy web, sinh tự động từ repo phát triển** — chọn: repo phát triển giữ nguyên; Vercel/Render triển khai từ repo bản chạy web.
- B. Bỏ theo dõi test/tài liệu trong repo phát triển: mất test trên CI và máy khác — loại.
- C. Chỉ xoá file rác: không đạt yêu cầu — loại.

## What
- `00-bootstrap/30-tools/release/make-release.mjs <thư mục> [--commit "…"]`: chép file ĐÃ COMMIT theo danh sách cho phép (gốc: package.json, pnpm-lock, workspace, turbo, tsconfig, vercel.json, render.yaml; `05-source/**` trừ test, AGENTS/CLAUDE/README, `database/90-tests`, `media-src`; `00-bootstrap/30-tools/web`), bỏ "prepare" (lefthook) trong package.json, thêm README ngắn; giữ `.git` của đích.
- Test cổng repo: danh sách cho phép giữ/bỏ đúng; mọi gói workspace còn package.json.
- DEPLOY-RUNBOOK mục 10: tạo repo, đồng bộ, đổi Vercel/Render sang repo mới.

## Out of scope
Xoá file khỏi repo phát triển; tự tạo repo GitHub / đổi Vercel, Render (chủ dự án làm trên trang quản lý).
