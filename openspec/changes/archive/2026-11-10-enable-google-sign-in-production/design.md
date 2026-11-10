# Design

## Interfaces

- Vercel config at repository root: `outputDirectory: "05-source/frontend/app-classroom/dist"`, a permanent host-conditional redirect from `www.chapyvoca.io.vn` to `https://chapyvoca.io.vn/:path*`, and ordered rewrites `[{ source: "/api/:path*", destination: "https://chapyvoca.onrender.com/api/:path*" }, { source: "/(.*)", destination: "/index.html" }]`.
- No new application exports or API contracts. The existing learner browser client continues to call same-origin `/api/*`.
- Standards: `vercel.json` — SEC-10, SEC-12, SEC-13; deployment contract test — SEC-10, SEC-11, SEC-12, SEC-13; Render runbook — SEC-10, SEC-11, SEC-12.

## Reuse check

| Need | Existing module | Decision |
|---|---|---|
| Same-origin learner auth requests | `05-source/frontend/app-classroom/src/app/account.ts`, `05-source/frontend/api-client/src/endpoints/auth/auth-call.ts` | Keep existing `/api/*` paths; no client change. |
| Canonical host for exact auth origins | Vercel `redirects` with `has: [{ type: "host", value: "www.chapyvoca.io.vn" }]` | Permanently redirect the `www` host to apex before the app or OAuth starts. |
| Local API proxy | `05-source/frontend/app-classroom/vite.config.ts` | Reuse its `/api` path convention; production uses Vercel external rewrite. |
| Existing OAuth provider and callback | `05-source/backend/server/src/core/auth/better-auth.ts`, `auth-routes.ts` | Keep server implementation and learner-only role guard unchanged. |
| Provider setup guidance | `07-deployment/20-render/RENDER.md` | Extend the existing Render guide with Vercel proxy order and OAuth verification. |
| Deployment config assertions | `06-testing/60-repo-gates/render-deploy.test.ts` | Keep Render checks as-is; add one focused Vercel routing contract test. |

## Rejected approaches

- Direct browser calls to Render would make session cookies cross-origin and add CORS/credential failure modes.
- Moving Fastify auth to Vercel functions would duplicate runtime behavior and risk breaking Better Auth's existing callback/session handling.
- Adding OAuth credentials to Vercel build variables or `vercel.json` violates SEC-10/SEC-11; only Render runtime secrets hold the client secret.

## Budgets

- No frontend JavaScript or media additions; bundle-size and frame-time budgets are unchanged.
- API rewrites must not opt into CDN caching. Vercel external rewrites are not cached by default; do not add `x-vercel-enable-rewrite-caching` to `/api/*`.
- The host-specific redirect canonicalizes public `www` requests while leaving Vercel Preview hostnames unchanged; Vercel processes redirects before rewrites.
- Preserve the existing Vite SPA fallback after the more-specific API rewrite so `/ca-nhan` and other deep links load `index.html`.

## Runtime setup

- Put `vercel.json` beside root `package.json`. Set the Vercel project's Root Directory to the repository root so `outputDirectory` resolves from that root.
- Add `https://chapyvoca.io.vn` as the Google OAuth authorized JavaScript origin and `https://chapyvoca.io.vn/api/auth/callback/google` as the authorized redirect URI.
- Set the paired `GOOGLE_CLIENT_ID` and `GOOGLE_CLIENT_SECRET` as Render runtime secrets. Keep `PUBLIC_URL=https://chapyvoca.io.vn`; never place provider credentials in the frontend build environment.
- The Git branch deployment is only a preview. Production OAuth is verified after the change is merged and secrets/origin/redirect settings are present in the provider dashboards.
