# Proposal: Triển khai `app-admin` tách biệt tại `chapyvoca.io.vn/admin/`

## Why
- `05-source/frontend/app-admin` đã là ứng dụng Vite độc lập (`base: "/admin/"`, CSP riêng, không nhập vào `app-classroom`), nhưng [vercel.json](file:///d:/Source/myapp/chapySync/vercel.json) hiện chỉ xuất `05-source/frontend/app-classroom/dist` và rewrite mọi route về `/index.html`, nên `https://chapyvoca.io.vn/admin/` chưa phục vụ được trang quản trị.
- Workbox `navigateFallbackDenylist` trong `app-classroom` hiện chỉ loại `/^\/api\//`, chưa loại `/^\/admin(\/|$)/`, khiến Service Worker của trang học viên chặn điều hướng sang `/admin/`.

## Options
1. **Option A (Chosen) — Ghép 2 bản build độc lập vào `dist-site/` lúc deploy (`dist-site/` = classroom, `dist-site/admin/` = admin)**: Zero byte admin vào `app-classroom/dist` hay Workbox precache; dùng chung domain & cookie xác thực `chapyvoca.io.vn`; chỉ cần 1 project Vercel + header `X-Robots-Tag: noindex, nofollow` trên `/admin/`.
2. **Option B — Chép `app-admin/dist` vào `app-classroom/dist/admin`**: Đơn giản hơn 1 bước nhưng trộn thư mục đầu ra của `app-classroom`, dễ gây nhầm cho `js-budget`/Workbox nếu thứ tự build thay đổi.
3. **Option C — Subdomain `admin.chapyvoca.io.vn` (2 project Vercel)**: Tách tuyệt đối nhưng phát sinh cấu hình cookie cross-subdomain cho Better Auth và quản lý 2 deploy.

## What Changes
- Thêm `00-bootstrap/30-tools/web/assemble-site.mjs` + script `pnpm build:site` ghép `app-classroom/dist` → `dist-site/` và `app-admin/dist` → `dist-site/admin/` (kiểm tra sạch source map và đủ tệp đầu ra).
- Cập nhật `05-source/frontend/app-classroom/vite.config.ts`: thêm `/^\/admin(\/|$)/` vào `navigateFallbackDenylist`.
- Cập nhật `vercel.json`: `buildCommand: "pnpm build && pnpm build:site"`, `outputDirectory: "dist-site"`, rewrite `/admin` và `/admin/:path*` → `/admin/index.html`, header `X-Robots-Tag: noindex, nofollow` cho `/admin/(.*)`.
- Cập nhật `.gitignore` bỏ qua `dist-site/`, chạy thêm `security:scan-bundle` trên `app-admin/dist`.
- Thêm repo-gate test `06-testing/30-repo-gates/deploy-admin-separate.repo.test.ts`.

## Out of scope
- Không thay đổi giao diện hay API trong `app-admin` (thuộc M2 `add-admin-hsk-cms`).
- Không thay đổi cấu hình Render hay Better Auth origin (đã dùng `chapyvoca.io.vn`).
