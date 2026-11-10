# Hướng dẫn Google Cloud cũ

> Tài liệu này được giữ lại để tham chiếu lịch sử. Firebase Hosting và Cloud Run không còn là kiến trúc triển khai hiện hành của ChapyVoca.

Kiến trúc hiện hành dùng Neon cho PostgreSQL, Render cho backend, Vercel cho frontend, và Cloudflare cho DNS/CDN. Làm theo [hướng dẫn Render](../20-render/RENDER.md) cho backend; hướng dẫn Vercel/Cloudflare sẽ được bổ sung trong các giai đoạn tiếp theo.

Google Search Console vẫn có thể dùng với bất kỳ nhà cung cấp hosting nào. Việc xác minh domain và gửi sitemap sẽ được thực hiện sau khi `https://chapyvoca.io.vn` được nối với frontend production.
