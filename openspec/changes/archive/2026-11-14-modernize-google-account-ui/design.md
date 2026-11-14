# Design

## Interfaces

### 1. `05-source/shared/schemas/src/api/learner/get-learner-profile.contract.ts`
- **Standards:** `SEC-01` (no S1/email returned), `TS-03` (Zod at boundary), `CC-01`
- **Signatures:**
  ```ts
  export const getLearnerProfileContract = defineContract({
    action: "get-learner-profile",
    method: "GET",
    path: "/api/learner/profile",
    auth: "learner",
    status: 200,
    params: none,
    query: none,
    body: none,
    response: z.object({
      googleName: z.string().max(120),
      googleImage: z.string().url().max(500).nullable().optional(),
      googleLinked: z.boolean().optional(),
      profile: learnerProfileSchema.nullable(),
    }).strict(),
  });
  ```

### 2. `05-source/backend/server/src/core/auth/auth-plugin.ts` & `session-resolver.ts`
- **Standards:** `SEC-01`, `SEC-04`, `SEC-12`
- **Signatures:**
  ```ts
  export interface AuthUser {
    readonly id: string;
    readonly schoolId: string;
    readonly role: "learner" | "teacher" | "school_admin" | "platform_admin";
    readonly name?: string;
    /** Ảnh đại diện Google (chỉ nhận URL https://*.googleusercontent.com hợp lệ cho học viên). */
    readonly image?: string | null;
  }
  export function sanitizeGoogleAvatar(raw: unknown): string | null;
  ```

### 3. `05-source/backend/server/src/modules/learner/get-learner-profile/service.ts`
- **Standards:** `SEC-01`, `ADR-0017`
- **Signatures:**
  ```ts
  export async function run(
    _input: RouteInput<typeof getLearnerProfileContract>,
    deps: AppDeps,
    user: AuthUser
  ): Promise<{
    readonly googleName: string;
    readonly googleImage?: string | null;
    readonly googleLinked?: boolean;
    readonly profile: LearnerProfile | null;
  }>;
  ```

### 4. `05-source/frontend/app-classroom/src/app/account.ts`
- **Standards:** `SEC-01`, `CC-05`, `ADR-0017`
- **Signatures:**
  ```ts
  export type AccountState =
    | { readonly kind: "loading" }
    | { readonly kind: "guest" }
    | {
        readonly kind: "learner";
        readonly googleName: string;
        readonly googleImage: string | null;
        readonly googleLinked: boolean;
        readonly profile: LearnerProfile | null;
      };
  export async function switchGoogleAccount(back?: string): Promise<boolean>;
  ```

### 5. `05-source/frontend/app-classroom/src/routes/site/site-header.tsx` & `05-source/frontend/app-classroom/src/routes/account/account-page.tsx`
- **Standards:** `UX-01`, `MOB-01..05` (touch targets ≥ 48 px, 320–1024 px no horizontal overflow), `SEC-01`, `MOTION-MEDIA §9`
- **Behavior:**
  - `SiteHeader`: removes standalone `.sh-google` button; integrates Google badge/status directly inside `.sh-learner` (the Learner/Personal icon capsule). When logged in and `googleImage` is present, displays the learner's Google avatar (with `referrerPolicy="no-referrer"` and automatic fallback to `/brand/chapy-256.webp` on error); when guest, displays Chapy with a corner Google badge (`data-testid="learner-google-badge"`).
  - `AccountPage` (`/ca-nhan`):
    - **Guest (`SignInCard`):** Modern 2-zone Hero Card with Chapy badge, 3 visual Bento perk cards, and tactile Google Sign-In button (`data-testid="google-sign-in"`).
    - **Logged-in (`ProfileCard`):** Modern **Bento Profile Dashboard** with Google avatar (`data-testid="account-avatar-img"` when `googleImage` is present, or initial fallback), verified Google status badge (`data-testid="account-google-linked"`), 3 Bento stat cards (`tabular-nums`), and a dedicated Google Account management bar with **Đổi tài khoản Google** (`data-testid="account-switch-google"`) and **Đăng xuất** (`data-testid="account-sign-out"`).

## Reuse Check

| Need | Existing module used | Or new, because... |
|---|---|---|
| Google logo SVG | `05-source/frontend/app-classroom/src/routes/site/site-icons.tsx` (`GoogleMark`) | Reused in `SiteHeader` badge and `AccountPage` |
| Start Google OAuth & Sign out | `05-source/frontend/app-classroom/src/app/account.ts` (`startGoogleSignIn`, `signOutAccount`) | Extended with `switchGoogleAccount` (calls `signOut` then `signInWithGoogle`) |
| Design tokens & sunny palette | `05-source/frontend/ui/src/tokens/tokens.css`, `site.css` | Reused; refined surface borders/shadows to Modern Tactile Bento |

## Rejected Approaches & Lessons

- **Never put two endpoints or two actions in one file (Rule 14):** Reuse `get-learner-profile` rather than adding a separate avatar endpoint.
- **Keep shared pure modules out of route groups (`LESSONS.md` 2026-11-09):** `site-icons.tsx` stays in the shell chunk; no circular imports between `zone-learn` and `zone-arcade`.
- **CSP strictness (`SEC-20`):** Only allow `https://*.googleusercontent.com` in `img-src` (in `vite.config.ts`), and validate `googleImage` on the server so arbitrary third-party tracking URLs are never rendered.

## Budgets Affected

- **Classroom shell JS budget:** < +0.6 KB gzip (well within 250 KB gzip limit).
- **Zone-learn chunk budget:** < +0.8 KB gzip (well within 120 KB gzip limit).

