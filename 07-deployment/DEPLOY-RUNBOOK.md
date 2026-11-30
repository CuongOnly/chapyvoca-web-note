# Sổ tay deploy ChapyVoca — đổi domain, đổi server, dựng lại từ đầu

Ghi lại toàn bộ thao tác đã làm khi đưa ChapyVoca lên `chapyvoca.io.vn` (11/2026). Dùng khi đổi tên miền, chuyển API sang server khác, chuyển database, hoặc dựng lại mọi thứ từ đầu.

> **Không bao giờ** dán mật khẩu, chuỗi kết nối database, Client secret hay khoá API vào chat, issue, commit hay file trong repo. File này chỉ ghi *tên* biến, không ghi giá trị.

## 1. Kiến trúc đang chạy

```
Trình duyệt ──► chapyvoca.io.vn (Vercel: web + /admin)
                   │  /api/*  ── rewrite ──►  chapyvoca.onrender.com (Render: API Fastify)
                   │                              │
                   │                              ├─► Neon "chapyvoca-0", database neondb
                   │                              ├─► Google OAuth (đăng nhập)
                   │                              └─► SePay (webhook tiền về), VietQR (ảnh QR)
                   └─ www.chapyvoca.io.vn ── 308 ──► chapyvoca.io.vn
```

| Thành phần | Ở đâu | Tên |
|---|---|---|
| Web (app học + `/admin`) | Vercel | project `chapy-voca-7tos` (team `cuongonlys-projects`), deploy khi push nhánh `main` |
| API | Render | web service `chapyvoca` / **`chapyvoca-0`** (`srv-dbov26m7bikc73ac2v7g`, `https://chapyvoca.onrender.com`, Native Node 24) — **CHỈ deploy trên `chapyvoca-0`, tuyệt đối KHÔNG dùng `chapyvoca-1`** |
| Database | Neon | project `chapyvoca-0`, database `neondb`, endpoint `ep-ancient-mode-azl6gljf` (vùng `ap-southeast-1`) |
| Đăng nhập Google | Google Cloud → Google Auth Platform | OAuth client "Web Chapyvoca" (Client ID đuôi `…190.apps.googleusercontent.com`) |
| Tên miền | nhà đăng ký `.io.vn` | DNS trỏ về Vercel |

## 2. Chỗ trong mã ghi cứng domain / server

Đổi domain hoặc đổi server API thì sửa **tất cả** các chỗ này trong một commit:

| File | Nội dung |
|---|---|
| `vercel.json` | `redirects` (host `www.…` → domain chính) và `rewrites` `/api/:path*` → URL server API |
| `render.yaml` | `PUBLIC_URL`, `ALLOWED_ORIGINS` |
| `05-source/frontend/app-classroom/src/app/seo.ts` | `SEO_ORIGIN` (canonical, sitemap, JSON-LD) và `ALT_NAMES` (có tên domain) |
| `05-source/frontend/app-classroom/index.html` | `<link rel="canonical">` |
| `05-source/frontend/app-classroom/public/robots.txt` | dòng `Sitemap:` |
| `05-source/frontend/app-classroom/src/routes/home/i18n/vi.json`, `en.json` | câu hỏi "Chapy Voca và ChapyVoca có khác nhau không?" nhắc tên domain |
| `05-source/frontend/app-classroom/test/seo-output.test.ts`, `test/seo.test.ts` | test ghim domain và tiêu đề |

Kiểm tra lại bằng: `git grep -n "chapyvoca.io.vn"` và `git grep -n "onrender.com"`.

## 3. Biến môi trường của API (Render → Environment)

| Biến | Bắt buộc | Giá trị / ghi chú |
|---|---|---|
| `NODE_ENV` | có | `production` |
| `HOST` | có | `0.0.0.0` (Render tự cấp `PORT`, đừng tự đặt) |
| `PUBLIC_URL` | có | `https://<domain chính>` — **phải là https** |
| `ALLOWED_ORIGINS` | có | `https://<domain chính>` (origin chính xác, không `/` cuối, không `*`) |
| `TRUST_PROXY` | có | `1` |
| `DATABASE_URL` | có | Neon, user `classplay_app`, host **`-pooler`** |
| `AUTH_DATABASE_URL` | có | Neon, user `classplay_auth`, host **KHÔNG có `-pooler`** (xem mục 8) |
| `BETTER_AUTH_SECRET` | có | chuỗi ngẫu nhiên ≥ 32 ký tự. Đổi giá trị này thì mọi người bị đăng xuất |
| `GOOGLE_CLIENT_ID` + `GOOGLE_CLIENT_SECRET` | để đăng nhập | đặt **cả hai**; thiếu một thì server dừng ngay khi khởi động |
| `GEMINI_API_KEY` | tuỳ chọn | trợ lý "Hỏi Chapy"; để trống là tắt |
| `BILLING_BANK_ACCOUNT`, `BILLING_BANK_CODE`, `BILLING_ACCOUNT_NAME` | để nhận tiền | thiếu một trong ba → QR tặng cỏ / mua gói báo "sắp mở" (HTTP 503) |
| `SEPAY_WEBHOOK_KEY`, `SEPAY_API_TOKEN`, `BILLING_DATABASE_URL` | để tự xác nhận tiền về | `BILLING_DATABASE_URL`: user `classplay_billing`, host `-pooler` |

Mẫu chuỗi kết nối Neon (thay **cả** phần trong `< >`, không để sót dấu `<` `>`):

```
postgresql://<user>:<mật khẩu>@<endpoint>[-pooler].<vùng>.aws.neon.tech/neondb?sslmode=require
```

Mật khẩu nên tạo bằng `node -e "console.log(require('crypto').randomBytes(24).toString('base64url'))"`: kết quả không có ký tự đặc biệt, dán thẳng vào URL được.

## 4. Đổi tên miền (giữ nguyên server)

1. **Vercel** → project → *Settings → Domains*: thêm domain mới và bản `www.`. Đặt domain không `www` làm **Primary**. Làm theo bản ghi DNS Vercel đưa ra (A `76.76.21.21` cho domain gốc, CNAME `cname.vercel-dns.com` cho `www`), chờ chứng chỉ SSL "Valid".
2. **Mã:** sửa các file ở mục 2, chạy `pnpm check`, commit, push `main`.
3. **Render** → Environment: đổi `PUBLIC_URL` và `ALLOWED_ORIGINS` sang domain mới → Save (Render tự deploy lại).
4. **Google Cloud** → Google Auth Platform → Clients → "Web Chapyvoca":
   - *Authorized JavaScript origins*: thêm `https://<domain mới>`
   - *Authorized redirect URIs*: thêm `https://<domain mới>/api/auth/callback/google`
   - *Branding → Authorized domains*: thêm domain mới.
   - Giữ dòng domain cũ tới khi domain mới chạy ổn. Thay đổi có thể mất 5 phút tới vài giờ để có hiệu lực.
5. **SePay** (nếu đã bật): đổi URL webhook thành `https://<domain mới>/api/billing/sepay-webhook`.
6. **Search Console:** thêm property cho domain mới, gửi `https://<domain mới>/sitemap.xml`. Ở property cũ dùng *Change of address* để chuyển thứ hạng.
7. **Domain cũ:** giữ trong Vercel và chuyển hướng 308 sang domain mới (thêm một mục `redirects` trong `vercel.json`) ít nhất 6–12 tháng để không mất thứ hạng.
8. Kiểm tra theo mục 9.

## 5. Đổi server API (rời Render hoặc tạo service mới)

1. Tạo service Node 24 ở nơi mới, chạy từ gốc repo:
   - Build: `corepack enable && pnpm install --frozen-lockfile && pnpm --filter @classplay/server build`
   - Start: `pnpm --filter @classplay/server start`
   - Health check: `/api/health`
2. Đặt **toàn bộ** biến ở mục 3. Chép từ Render sang, không lấy từ `.env` trên máy: trong `.env` máy các URL database trỏ về `127.0.0.1`.
3. Kiểm tra trực tiếp trên URL mới: `https://<server mới>/api/health` phải trả `{"status":"ok"}` và `https://<server mới>/api/auth/ok` phải trả `{"ok":true}`.
4. Sửa `vercel.json` → `rewrites` `/api/:path*` sang URL server mới, push `main`.
5. Thử đăng nhập Google và mở trang Mua gói trên domain thật rồi mới tắt server cũ.
6. Gói miễn phí của Render "ngủ" sau 15 phút không dùng; lần mở đầu chậm 30–60 giây (web đã hiện "máy chủ đang thức dậy" và tự thử lại). Muốn hết chậm thì dùng gói trả phí, hoặc giữ server thức bằng lịch gọi miễn phí (mục 5a).

### 5a. Giữ server Render thức (UptimeRobot, chủ dự án chọn 2026-11-29)

1. Đăng ký miễn phí tại uptimerobot.com → *New monitor*.
2. Monitor type **HTTP(s)**; URL **`https://chapyvoca.onrender.com/api/auth/ok`** (gọi thẳng Render, không qua Vercel; không đụng database nên Neon vẫn được ngủ); interval **5 minutes**; tên "ChapyVoca API".
3. (Tuỳ chọn) Bật báo email khi down — đây cũng là cảnh báo server chết.
4. Gói miễn phí Render có **750 giờ/tháng cho cả tài khoản**: một service chạy suốt ≈ 744 giờ. Chỉ để **một** service miễn phí chạy (`chapyvoca-0`); service khác (vd. `chapyvoca-1`) phải *Suspend*, nếu không sẽ hết giờ giữa tháng.
5. Kiểm tra: sau 30 phút không ai dùng, mở `https://chapyvoca.io.vn` → đăng nhập Google phải nhanh (vài giây).

## 6. Dựng database mới (Neon project / branch mới)

Làm trong **thư mục sạch** (git worktree), **không** chạy từ thư mục làm việc chính, vì `.env` ở đó có thể trỏ nhầm database:

```bat
cd D:\Source\myapp
git -C chapySync worktree add ..\chapy-deploy main     REM lần đầu; lần sau: cd chapy-deploy && git checkout --detach origin/main
cd chapy-deploy
pnpm install --frozen-lockfile --ignore-scripts
set "MIGRATOR_DATABASE_URL=<chuỗi kết nối neondb_owner>"
pnpm db:apply --roles
set MIGRATOR_DATABASE_URL=
```

(cmd dùng `set`, PowerShell dùng `$env:MIGRATOR_DATABASE_URL = "…"` rồi `Remove-Item Env:MIGRATOR_DATABASE_URL`.)

- Thành công khi dòng cuối là `db:apply OK — …neon.tech:5432/neondb (user neondb_owner)`. Lệnh chạy lại nhiều lần không sao; mỗi bản phát hành có migration mới (`70-migrations/V00xx`) thì chạy lại.
- `--roles` tạo `classplay_app`, `classplay_auth`, `classplay_billing`… và đặt sẵn `search_path = auth` cho `classplay_auth`. **Không** tạo các vai trò này bằng giao diện Neon.
- Đặt mật khẩu trong Neon → SQL Editor (đúng project + database):

```sql
ALTER ROLE classplay_app     WITH LOGIN PASSWORD '<mật khẩu 1>';
ALTER ROLE classplay_auth    WITH LOGIN PASSWORD '<mật khẩu 2>';
ALTER ROLE classplay_billing WITH LOGIN PASSWORD '<mật khẩu 3>';
```

- Kiểm tra: `SELECT rolconfig FROM pg_roles WHERE rolname = 'classplay_auth';` phải ra `{search_path=auth}`; `SELECT count(*) FROM information_schema.tables WHERE table_schema = 'auth';` phải ra số khác 0.
- Ghép 3 chuỗi kết nối (mục 3) → dán lên server → Save → Restart.
- Server chạy bằng tài khoản ít quyền; **không** dùng `neondb_owner` cho `DATABASE_URL` / `AUTH_DATABASE_URL`.

## 7. Bật đăng nhập Google cho domain mới

1. Google Cloud → **Google Auth Platform**:
   - *Branding*: tên app ChapyVoca, email hỗ trợ, *Authorized domains* = domain chính.
   - *Audience*: **Publish app** (In production); nếu để *Testing* thì chỉ email trong *Test users* đăng nhập được.
   - *Data access*: chỉ `openid`, `email`, `profile`.
2. *Clients* → client Web: thêm origin `https://<domain>` và redirect `https://<domain>/api/auth/callback/google`. Giữ thêm `http://localhost:5173` và `http://localhost:5173/api/auth/callback/google` cho dev.
3. Nếu tạo client mới: chép Client ID + secret vào `GOOGLE_CLIENT_ID` / `GOOGLE_CLIENT_SECRET` trên server, **đổi cả hai cùng lúc**. Google chỉ cho xem secret lúc tạo; mất thì bấm *Add secret* tạo cái mới.

## 8. Lỗi đã gặp và cách sửa

| Triệu chứng | Nguyên nhân | Sửa |
|---|---|---|
| Ôn tập / Luyện tập hiện "đăng nhập" rất lâu; nút Đăng nhập không làm gì | API không trả lời (server chết hoặc đang ngủ) | Xem *Logs* trên Render; web nay tự báo "máy chủ đang thức dậy" và thử lại |
| Log `connect ECONNREFUSED 127.0.0.1:5432` | URL database trên server bị chép từ `.env` máy (localhost) | Dùng chuỗi Neon (mục 3) |
| Log `ERR_INVALID_URL` | Chuỗi kết nối còn `<…>`, dấu cách, ngoặc kép, hoặc mật khẩu có `@ # / ?` | Ghép lại đúng mẫu; tạo mật khẩu bằng lệnh `base64url` |
| Log `password authentication failed for user …` | Mật khẩu trên server khác mật khẩu đặt bằng `ALTER ROLE` (hoặc chạy SQL nhầm branch / database) | Chạy lại `ALTER ROLE` đúng project + `neondb`, dán lại đúng chuỗi, Restart |
| Log `unsupported startup parameter in options: search_path` | Pooler Neon từ chối tham số khởi động | Đã sửa trong mã (commit `20879e4`): kết nối qua pooler không gửi tham số đó nữa |
| Log `Database schema mismatch — Missing tables user, session…` | Kết nối đăng nhập không thấy schema `auth` | `AUTH_DATABASE_URL` dùng host **không** `-pooler`; kiểm tra `rolconfig` (mục 6) |
| `/api/auth/*` trả 500, `/api/health` vẫn `ok` | Chỉ kết nối đăng nhập (`classplay_auth`) lỗi | Như hai dòng trên |
| Google báo `Lỗi 400: redirect_uri_mismatch` | Client OAuth chưa có redirect của domain thật | Mục 7 bước 2 |
| `/api/health` trả `degraded` | Kết nối `DATABASE_URL` (`classplay_app`) lỗi | Xem log, sửa như các dòng trên |
| Giỏ cỏ / Mua gói báo "sắp mở" (HTTP 503) | Thiếu `BILLING_BANK_*` trên server | Thêm 3 biến ở mục 3 |
| `db:apply` báo "thiếu DATABASE_URL" | Gõ cú pháp PowerShell `$env:` trong cmd, hoặc chưa đặt biến | Dùng đúng cú pháp shell (mục 6) |
| Tiền về nhưng web không "cúi chào" | Chưa bật SePay webhook | Đặt biến SePay + URL webhook `/api/billing/sepay-webhook` trong SePay |

## 9. Kiểm tra sau mỗi lần deploy

```bash
curl https://<domain>/api/health          # {"status":"ok"}
curl https://<domain>/api/auth/ok         # {"ok":true}
curl -i https://<domain>/api/learner/profile   # 401 khi chưa đăng nhập (không phải 5xx)
curl -I https://www.<domain>/             # 308 → https://<domain>/
```

Rồi kiểm tra trên trình duyệt:

1. Mở `/on-tap` khi chưa đăng nhập: thấy lời mời đăng nhập.
2. Bấm "Tiếp tục với Google": tới màn chọn tài khoản, ghi "Tiếp tục tới <domain>".
3. Đăng nhập xong: quay về đúng trang, Chapy hỏi trình độ.
4. Footer → "Tặng Chapy bó cỏ": hiện mã QR. Trang `/mua-goi` hiện các gói.
5. `/admin` mở được và đăng nhập quản trị được.

## 10. Bảo mật sau khi xong

- Xoá mọi file tạm có mật khẩu (ví dụ file ghi chuỗi kết nối).
- Mật khẩu nào từng bị dán vào chat thì đổi ngay (Neon → Roles → Reset password, hoặc `ALTER ROLE`).
- Không commit `.env`, `.vercel/`, file `.xlsx` hay ảnh nháp.
- Search Console + Bing Webmaster: xác minh domain, gửi sitemap, *Request indexing* trang chủ.

## 10. Repo bản chạy web (chủ dự án chọn 2026-11-30)

Repo phát triển (`CuongOnly/ChapyVoca`) giữ đủ test, kế hoạch, tài liệu, cấu hình AI. Web triển khai từ một **repo riêng chỉ chứa file cần để build và chạy**, sinh tự động — không sửa tay trong repo đó.

**Lần đầu**
1. Trên GitHub tạo repo **trống, riêng tư** (vd. `chapyvoca-web`), không thêm README.
2. Trên máy:
   ```bat
   cd D:\Source\myapp
   git clone https://github.com/<tài khoản>/chapyvoca-web.git
   cd chapySync
   node 00-bootstrap/30-tools/release/make-release.mjs ..\chapyvoca-web --commit "chore(release): first release"
   ```
3. **Vercel** → project → *Settings → Git*: *Disconnect* repo cũ, *Connect* `chapyvoca-web` (nhánh `main`). Build command / output giữ nguyên (đọc từ `vercel.json`).
4. **Render** `chapyvoca-0` → *Settings → Build & Deploy → Repository*: đổi sang `chapyvoca-web` (nhánh `main`), Root Directory để trống. Biến môi trường giữ nguyên.
5. Kiểm tra theo mục 9.

**Mỗi lần cập nhật**: push repo phát triển như thường (CI chạy test), rồi
```bat
node 00-bootstrap/30-tools/release/make-release.mjs ..\chapyvoca-web --commit "chore(release): <nội dung>"
```
Vercel/Render tự triển khai khi repo bản chạy web có commit mới. Cơ sở dữ liệu vẫn áp từ repo phát triển (mục 6, `pnpm db:apply`) **trước** khi đồng bộ bản có migration mới.
