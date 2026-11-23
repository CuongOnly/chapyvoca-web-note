# Triển khai

| Tài liệu | Nội dung |
|---|---|
| `DEPLOY-RUNBOOK.md` | **Sổ tay thao tác:** đổi domain, đổi server API, dựng database mới, bật Google đăng nhập, lỗi đã gặp và cách kiểm tra |
| `20-render/RENDER.md` | Backend Fastify trên Render, Neon, secrets, kiểm tra sức khỏe và rollback |
| `10-environments/ENVIRONMENTS.md` | Phân tách local, staging và production |
| `20-ci-cd/CI-CD.md` | CI và điều kiện merge |
| `30-docker/` | Dockerfile server và PostgreSQL cho phát triển cục bộ |
| `40-release/RELEASE.md` | Checklist phát hành PWA và server |
| `50-operations/OPERATIONS.md` | Sao lưu, khôi phục, giám sát và xử lý sự cố |
| `60-google-cloud/GOOGLE-CLOUD.md` | Hướng dẫn Firebase/Cloud Run cũ; không thuộc kiến trúc triển khai hiện hành |

Kiến trúc mục tiêu: Vercel phục vụ frontend, Render chạy API, Neon lưu PostgreSQL, Cloudflare quản lý DNS/CDN. Các giai đoạn Vercel và Cloudflare được theo dõi riêng trong OpenSpec.
