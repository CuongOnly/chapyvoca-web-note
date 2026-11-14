# Design

## Interfaces

```ts
// 00-bootstrap/30-tools/db/check-auth-env.mjs — standards: SEC-10, SEC-11, CC-01
export function inspectAuthEnv(env: Readonly<Record<string, string | undefined>>): {
  readonly ok: boolean;
  readonly publicUrl: string;
  readonly callbackUrl: string;
  readonly origins: readonly string[];
  readonly checks: readonly { readonly key: string; readonly status: "ok" | "missing" | "invalid"; readonly note: string }[];
};

// 05-source/shared/schemas/src/api/learner/get-learner-profile.contract.ts — standards: SEC-01, TS-03, ADR-0006, ADR-0017
export const getLearnerProfileContract: ApiContract; // response adds optional `googleLinked: z.boolean().optional()`

// 05-source/backend/server/src/core/auth/better-auth.ts — standards: SEC-12, SEC-13, SEC-15, SEC-21, ADR-0005, ADR-0017
export function createAuth(o: AuthOptions): ChapyAuth; // account.accountLinking = { enabled: true, trustedProviders: ["google"], allowDifferentEmails: false }

// 05-source/backend/server/src/modules/learner/get-learner-profile/service.ts — standards: SEC-01, ADR-0017
export async function run(_input: RouteInput<typeof getLearnerProfileContract>, deps: AppDeps, user: AuthUser): Promise<{
  readonly googleName: string;
  readonly googleLinked?: boolean;
  readonly profile: LearnerProfile | null;
}>;

// 05-source/frontend/api-client/src/endpoints/auth/sign-in-google.api.ts — standards: SEC-12, SEC-20, ADR-0017
export function safeInternalPath(path: string, fallback?: string): string;
export async function signInWithGoogle(back: string, failed: string): Promise<ApiResult<string>>;

// 05-source/frontend/app-classroom/src/app/account.ts — standards: SEC-01, rule 5, CC-05, ADR-0017
export type AccountState =
  | { readonly kind: "loading" }
  | { readonly kind: "guest" }
  | { readonly kind: "learner"; readonly googleName: string; readonly googleLinked: boolean; readonly profile: LearnerProfile | null };

// 05-source/frontend/app-classroom/src/routes/site/site-icons.tsx — standards: rule 11, rule 8, PERFORMANCE §8
export function GoogleMark(props?: { readonly size?: number }): ReactNode;
```

## File standards table

| File | Responsibility | Standards |
|---|---|---|
| `00-bootstrap/30-tools/db/check-auth-env.mjs` | Kiểm tra biến môi trường Google OAuth + Better Auth và in Origin/Redirect URI cần khai báo trên Google Cloud Console mà không lộ giá trị bí mật | SEC-10, SEC-11, CC-01 |
| `package.json` | Thêm lệnh `pnpm auth:check` | CC-01 |
| `05-source/shared/schemas/src/api/learner/get-learner-profile.contract.ts` | Hợp đồng `get-learner-profile` có thêm `googleLinked?: boolean` | SEC-01, TS-03, ADR-0017 |
| `05-source/backend/server/src/core/auth/better-auth.ts` | Bật `accountLinking` (`trustedProviders: ["google"]`, `allowDifferentEmails: false`) cho học viên, giữ `social-guard` chặn vai trò đặc quyền | SEC-12, SEC-13, SEC-15, ADR-0017 |
| `05-source/backend/server/src/modules/learner/get-learner-profile/service.ts` | Trả thêm `googleLinked` từ `auth.account` (`providerId === "google"`) khi có `deps.authApi` | SEC-01, ADR-0017 |
| `05-source/frontend/api-client/src/endpoints/auth/sign-in-google.api.ts` | Ràng buộc `back` và `failed` là đường dẫn nội bộ `/...` trước khi ghép `location.origin` | SEC-12, SEC-20 |
| `05-source/frontend/app-classroom/src/app/account.ts` | Lưu `googleLinked` trong `AccountState` (`learner`), hỗ trợ `startGoogleSignIn(back)` quay về trang gọi | SEC-01, rule 5, CC-05 |
| `05-source/frontend/app-classroom/src/routes/site/site-icons.tsx` | Dùng chung biểu tượng `GoogleMark` cho đầu trang và trang cá nhân | rule 11, PERFORMANCE §8 |
| `05-source/frontend/app-classroom/src/routes/site/site-header.tsx` | Nút đăng nhập Google một chạm trên đầu trang khi đang là khách (`guest`) | UX-01, MOB-01..05, WCAG |
| `05-source/frontend/app-classroom/src/routes/site/site.css` | Kiểu nút Google gọn trên đầu trang (ẩn nhãn chữ trên màn hẹp `< 768px` để không tràn 320 px) | MOB-01..05, PERFORMANCE §4 |
| `05-source/frontend/app-classroom/src/routes/account/account-page.tsx` | Dùng `GoogleMark` chung; hiện huy hiệu "Đã liên kết Google" hoặc nút "Liên kết với Google" trong hồ sơ học viên | UX-01, SEC-01, WCAG, MOB-01..05 |
| `05-source/frontend/app-classroom/src/routes/account/account.css` | Kiểu huy hiệu liên kết Google trên thẻ hồ sơ | MOB-01..05 |
| `05-source/frontend/app-classroom/src/i18n/{vi,en}.json` | Khoá ngôn ngữ cho huy hiệu/nút liên kết Google và nút đăng nhập nhanh trên đầu trang | rule 7 |

## Reuse check

| Need | Existing module | Decision |
|---|---|---|
| Kiểm tra định dạng khoá Google & Better Auth | `05-source/backend/server/src/core/config/secrets.ts` | Dùng cùng quy tắc kiểm tra trong `00-bootstrap/30-tools/db/check-auth-env.mjs` |
| Chặn giáo viên / quản trị bỏ qua TOTP qua Google | `05-source/backend/server/src/core/auth/social-guard.ts` | Dùng lại nguyên vẹn `guardAccountCreate` + `guardSessionCreate` |
| Gọi `/api/auth/sign-in/social` | `05-source/frontend/api-client/src/endpoints/auth/sign-in-google.api.ts` | Dùng lại, thêm `safeInternalPath` chống open-redirect |
| Biểu tượng chữ G nhiều màu | `05-source/frontend/app-classroom/src/routes/account/account-page.tsx` | Chuyển `GoogleMark` sang `routes/site/site-icons.tsx` để cả `site-header.tsx` và `account-page.tsx` dùng chung mà không tạo phụ thuộc vòng giữa các chunk |

## Rejected approaches

- `2026-11-09 · auth relay · Google sign-in "worked" in tests but hung on localhost · the /api/auth/* relay copied only set-cookie + content-type, so the OAuth 302 lost Location · forward Location, and test OAuth with a full callback flow (fake token endpoint), not only the start URL.`
- `2026-11-09 · vite chunk groups · /hoc and /nghe-nghiep crashed ("reading flatMap of undefined") after careers imported features/zh-arcade/arcade-logic · zone-learn ↔ zone-arcade became circular, so arcade-page ran before learn-tabs was set · keep shared pure modules out of route groups, and smoke-load every route after changing codeSplitting groups.`
- `2026-11-05 · device tests · isMobile: true widens the layout viewport to fit overflowing content · scrollWidth > innerWidth never fired · compare with the configured device width.`

## Budgets

- Shell JS gzip: tăng `< 0.4 KB` (trích `GoogleMark` dùng chung, không thêm thư viện). Tổng shell vẫn `< 250 KB` gzip.
- Không thêm truy vấn SQL sang bảng `app.*`; `googleLinked` đọc qua `internalAdapter.findAccounts(user.id)` của Better Auth.

