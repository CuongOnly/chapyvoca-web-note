# Môi trường

| Môi trường | Frontend | Backend | Database |
|---|---|---|---|
| local | Vite classroom | Fastify qua workspace | PostgreSQL 18 cục bộ |
| staging/preview | Vercel Preview (giai đoạn 2) | Render service riêng (giai đoạn 3) | Neon branch riêng |
| production — mục tiêu | Vercel tại `https://chapyvoca.io.vn` (giai đoạn 2) | Render `https://chapyvoca.onrender.com` | Neon production branch |

Cloudflare quản lý DNS/CDN cho domain ở giai đoạn 3. Bảng trên mô tả kiến trúc mục tiêu; chỉ đánh dấu môi trường đã hoạt động sau khi deploy và kiểm tra thật.

Giữ bí mật trong trình quản lý secrets của môi trường tương ứng. Không dùng credential production trong preview, không commit `.env*`, và không cấp quyền migration cho tiến trình web.
