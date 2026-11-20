# Tasks: deploy-admin-separate

## Files
- 00-bootstrap/30-tools/web/assemble-site.mjs
- 05-source/frontend/app-classroom/vite.config.ts
- vercel.json
- package.json
- .gitignore
- 06-testing/60-repo-gates/deploy-admin-separate.repo.test.ts
- 06-testing/60-repo-gates/vercel-google-auth.test.ts (cập nhật outputDirectory `dist-site` và SPA fallback ở cuối sau `/admin/*`)

## Group 1 — Test trước (`cp-test`)
- [x] Viết `06-testing/60-repo-gates/deploy-admin-separate.repo.test.ts`: kiểm tra `vercel.json` (outputDirectory `dist-site`, rewrite `/api/*`, `/admin`, `/admin/:path*`, `/(.*)`, header `X-Robots-Tag: noindex, nofollow`), kiểm tra `app-classroom/vite.config.ts` có `/^\/admin(\/|$)/` trong `navigateFallbackDenylist`, và kiểm tra `assembleSite` ghép 2 thư mục tách biệt + từ chối `.map`.
- Check: `pnpm vitest run --project repo 06-testing/60-repo-gates/deploy-admin-separate.repo.test.ts` (kỳ vọng FAIL trước khi cài đặt).

## Group 2 — Cài đặt (`cp-build`)
- [x] Tạo `00-bootstrap/30-tools/web/assemble-site.mjs` (`assembleSite` + CLI).
- [x] Cập nhật `05-source/frontend/app-classroom/vite.config.ts`: thêm `/^\/admin(\/|$)/` vào `navigateFallbackDenylist`.
- [x] Cập nhật `vercel.json`, `package.json` (`build:site` + quét `app-admin/dist` trong `security:scan-bundle`), `.gitignore` (`dist-site/`).
- Check: `pnpm build && pnpm build:site && pnpm vitest run --project repo 06-testing/60-repo-gates/deploy-admin-separate.repo.test.ts`

## Group 3 — Xác minh & rà soát (`cp-verify`, `cp-review`)
- [x] Chạy `pnpm typecheck`, `pnpm lint` (trên các tệp đổi), `pnpm boundaries`, `pnpm build`, `pnpm build:site`, `pnpm security:scan-bundle`, `pnpm size`, `openspec validate deploy-admin-separate`.
- [x] Rà soát bảo mật & hiệu năng.

## Phase log
- [x] plan · 2026-11-19 · M1 của `add-zh-cms-and-starter` (Option A: `dist-site/` ghép 2 bản build độc lập trên `chapyvoca.io.vn/admin/`, chủ sở hữu đã duyệt).
- [x] design · 2026-11-19 · Thiết kế `assembleSite`, Workbox denylist `/^\/admin(\/|$)/`, `vercel.json` + header `X-Robots-Tag: noindex, nofollow`, 6 tệp rõ ràng.
- [x] test · 2026-11-19 · 3 test trong `deploy-admin-separate.repo.test.ts` fail đúng lý do trước khi cài đặt.
- [x] build · 2026-11-19 · `assemble-site.mjs`, `vite.config.ts` denylist, `vercel.json`, `package.json`, `.gitignore`; 3/3 test pass.
- [x] verify · 2026-11-19 · typecheck 17/17, lint 0 lỗi, boundaries 1111/1111, build 3/3, build:site 247+4 tệp, scan-bundle sạch (classroom+admin), size shell 249.1/250 KB (+0 B), spec valid.
- [x] review · 2026-11-19 · security-reviewer BLOCK (SEC-20 headers) → bổ sung Referrer-Policy, CSP frame-ancestors 'none', HSTS + test → PASS.
