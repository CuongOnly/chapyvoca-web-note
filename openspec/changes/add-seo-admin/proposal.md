# add-seo-admin — SEO từng trang + cấu hình SEO trong admin (size M)

## Why
Chủ dự án 2026-11-17: làm SEO để website lên top, có cấu hình trong admin.

## What changes
1. `app/seo.ts`: 16 trang công khai có tiêu đề/mô tả/canonical riêng, Open Graph, Twitter, JSON-LD (WebSite, EducationalOrganization, BreadcrumbList, Course cho góc học); trang cá nhân noindex; mọi chữ quản trị được thoát ký tự. Nội dung trang chủ đã duyệt giữ nguyên.
2. Build: prerender dựng sẵn HTML từng trang (`dist/<path>/index.html`) + sitemap đủ trang; `SEO_SETTINGS_URL` → ghi cài đặt quản trị vào HTML tĩnh khi triển khai.
3. Lúc chạy: `useSeo` cập nhật <head> khi đổi trang / quản trị đổi cài đặt (chunk zone-seo, ngoài shell).
4. Admin nhóm "SEO": tên site, mẫu tiêu đề, mô tả, từ khoá, ảnh chia sẻ, mã xác minh Google/Bing, tiêu đề + mô tả riêng 7 trang chính.
