# ENVIRONMENTS
| Môi trường | Frontend | Backend | DB |
|---|---|---|---|
| local | `pnpm dev` | `pnpm --filter server dev` | Docker PostgreSQL 18 |
| staging | bản build PWA | 1 instance | PostgreSQL (nhà cung cấp trong nước) |
| production | CDN/hosting tĩnh | ≥ 2 instance | PostgreSQL có sao lưu mã hóa |
Bí mật chỉ ở trình quản lý bí mật của môi trường; không trong repo.
