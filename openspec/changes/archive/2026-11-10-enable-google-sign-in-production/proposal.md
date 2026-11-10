# Proposal

## Why

The learner Google sign-in flow and callback already exist in the backend and pass simulated end-to-end tests, but production needs the Vercel frontend to forward same-origin `/api/*` requests to Render. Without that route, the browser cannot complete the callback with the ChapyVoca-domain session cookie.

## What Changes

- Add repository-root `vercel.json` with the classroom `outputDirectory`, redirect `www` to the canonical apex origin, and ordered rewrites: `/api/*` to `https://chapyvoca.onrender.com/api/*`, followed by the SPA fallback.
- Document the production Google OAuth origin, callback URI, and paired Render secrets; credentials stay in provider dashboards.
- Add config checks for the proxy and verify the built app and OAuth redirect contract.
- Set the Vercel project's Root Directory to the repository root so the configured output path resolves correctly.

Options:
- **A (chosen):** Repository-root Vercel config selects the built classroom output, canonicalizes `www`, and proxies API requests to Render; it preserves secure same-origin cookie behavior.
- **B:** Call Render directly from the browser; introduces cross-origin credential and cookie handling risks.
- **C:** Move auth/API execution to Vercel functions; duplicates the existing Fastify runtime and expands deployment risk.

## Capabilities

### New Capabilities

None.

### Modified Capabilities

None. The existing `google-sign-in` contract already defines learner OAuth behavior; this change completes deployment wiring only.

## Impact

Packages/systems: `05-source/frontend/app-classroom`, Vercel, Render, and Google OAuth Console. No change to `05-source/shared/contracts`, auth roles, or database behavior. Production sign-in still requires the owner to configure Google OAuth credentials in Google and Render; no secret will be committed.

## Out of scope

Admin Google sign-in, Google Cloud hosting, database changes, and changing the existing learner-only OAuth policy.
