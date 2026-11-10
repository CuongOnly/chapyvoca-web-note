# Triển khai backend trên Render

## Phạm vi

Render chạy Fastify trong service hiện có `chapyvoca` tại `https://chapyvoca.onrender.com`. Neon giữ PostgreSQL. Vercel sẽ phục vụ classroom/admin và chuyển tiếp `/api/*` trong giai đoạn kế tiếp; Cloudflare quản lý DNS/CDN sau đó. URL chuẩn của website là `https://chapyvoca.io.vn`, không phải hostname Render.

## Đồng bộ service hiện có

`render.yaml` khai báo Native Node service tên `chapyvoca`, khớp với service trong log bạn gửi. Blueprint dùng build/start command tương ứng và health path `/api/health`; nó không chuyển service hiện có sang Docker.

Trước lần đồng bộ đầu tiên, mở Blueprint preview và xác nhận Render định cập nhật service hiện có. Nếu preview cho thấy sẽ tạo service mới, dừng lại và kiểm tra tên/resource trong Dashboard; không triển khai service trùng. Render có thể đưa service hiện có vào Blueprint và giữ lại giá trị environment đã đặt; các mục `sync: false` không tự thêm hoặc cập nhật secret khi đồng bộ Blueprint. Sau đó, kiểm tra thủ công các secret trong phần Environment của service.

Blueprint không đặt region để giữ nguyên region hiện tại của service. Xác nhận trong Render Dashboard rằng service ở Singapore trước khi đánh giá độ trễ tại Việt Nam; Render không cho đổi region của service hiện có. Nếu cần chuyển vùng, tạo kế hoạch service thay thế và chuyển API riêng.

## Build và runtime

- Runtime: Native Node `24.22.1` ở thư mục gốc repo.
- Build command: `corepack enable && pnpm install --frozen-lockfile && pnpm --filter @classplay/server build`. Corepack dùng phiên bản pnpm `10.18.0` khai báo trong `package.json`.
- Start command: `pnpm --filter @classplay/server start`. Render cung cấp `PORT`; ứng dụng bind `HOST=0.0.0.0`.
- Health check Render: `/api/health`. Endpoint hiện trả `{status}`; không trả database host, credential hoặc connection string. Render chỉ đánh giá mã HTTP 2xx/3xx; khi nghiệm thu, kiểm tra JSON có `status: "ok"` để xác nhận database trả lời. `status: "degraded"` là chưa sẵn sàng dù HTTP status thành công.

## Vercel classroom output

Đặt Vercel Project Root Directory là repository root (`.`), cùng cấp với `package.json` và `vercel.json`. File gốc chọn output `05-source/frontend/app-classroom/dist`; nếu Root Directory trỏ vào thư mục khác, cấu hình gốc có thể không được Vercel nạp và Vercel sẽ tiếp tục tìm `dist` ở vị trí mặc định. Giữ Build Command hiện tại miễn là log xác nhận task `@classplay/classroom:build` tạo thư mục trên.

`vercel.json` phải là JSON UTF-8 không BOM. Nó chuyển `www.chapyvoca.io.vn` sang `https://chapyvoca.io.vn` để Better Auth nhận đúng trusted origin; bảo đảm cả hai domain được gắn vào cùng Vercel project. Giữ rewrite `/api/:path*` tới Render đứng trước SPA fallback `/index.html`; không bật cache cho `/api/*`. Sau khi sửa cấu hình, deploy lại đúng branch chứa file và kiểm tra build output path trong Vercel log.

## Environment

Các giá trị không bí mật được khai báo trong Blueprint:

| Tên | Giá trị production |
|---|---|
| `NODE_ENV` | `production` |
| `HOST` | `0.0.0.0` |
| `PORT` | Render cấp tự động; không tự đặt |
| `PUBLIC_URL` | `https://chapyvoca.io.vn` |
| `ALLOWED_ORIGINS` | `https://chapyvoca.io.vn` (origin chính xác) |
| `TRUST_PROXY` | `1`; xác nhận lại sau khi Vercel/Cloudflare được nối |

Tạo các biến nhạy cảm trực tiếp trong Render Dashboard, không điền giá trị vào `render.yaml`, GitHub, file build hoặc chat:

| Tên | Khi nào cần | Vai trò |
|---|---|---|
| `DATABASE_URL` | Bắt buộc | Neon PostgreSQL qua TLS, user `classplay_app` ít quyền |
| `AUTH_DATABASE_URL` | Bắt buộc khi bật auth | Neon schema auth, user `classplay_auth` riêng |
| `BETTER_AUTH_SECRET` | Bắt buộc ở production | Chuỗi ngẫu nhiên tối thiểu 32 ký tự |
| `GOOGLE_CLIENT_ID` + `GOOGLE_CLIENT_SECRET` | Khi bật Google sign-in | Cấu hình cả cặp; callback cuối cùng là `https://chapyvoca.io.vn/api/auth/callback/google` |
| `GEMINI_API_KEY` | Tùy chọn | Chỉ cần cho trợ lý Chapy |

Neon URL cần bật TLS; dùng endpoint pooled tương thích với `pg` và transaction của server. Không dùng user owner, migrator hoặc superuser cho `DATABASE_URL`/`AUTH_DATABASE_URL`. Không gửi connection string vào repo hoặc log.

## Schema và migration

Tạo schema, role và quyền cần thiết trước khi bật service; dùng Neon production branch cho production và branch/credentials riêng cho staging. Không trỏ preview vào dữ liệu thật.

Không chạy `pnpm db:apply`, `--roles`, seed hoặc migration ở lệnh start/pre-deploy của web service. Server runtime chỉ dùng các function `api.*` và view `report.*`; migration có quyền DDL và cần được áp dụng tách biệt, có kiểm tra SQL thủ công. Giai đoạn CI/CD sẽ thiết kế job migration riêng với credential không được cấp cho web process. Không dùng Drizzle/Prisma ORM trong runtime.

## Nghiệm thu và rollback

1. Sau khi Render deploy xong, mở `https://chapyvoca.onrender.com/api/health` và xác nhận JSON có `status: "ok"`.
2. Kiểm tra log khởi động không có lỗi cấu hình; log không được chứa connection string, secret, cookie hay dữ liệu đăng nhập.
3. Sau khi Vercel được nối, xác nhận API qua `https://chapyvoca.io.vn/api/health` và kiểm tra đăng nhập bằng OAuth callback trên domain cuối.
4. Nếu revision mới lỗi, rollback về deploy trước trong Render Dashboard. Không rollback migration phá huỷ dữ liệu; thay vào đó dùng migration tương thích ngược và quy trình phục hồi đã duyệt.

Không chuyển DNS hoặc tuyên bố website đã ra mắt chỉ vì backend Render hoạt động; frontend/domain/SEO thuộc các giai đoạn sau.
