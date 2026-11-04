/**
 * @file 00-bootstrap/30-tools/security/scan-bundle.mjs
 * @purpose Fail the production build when the frontend bundle leaks secrets (SEC-10, SEC-14):
 *   - any import.meta.env.* other than VITE_PUBLIC_* in source
 *   - private keys / certificates (-----BEGIN … PRIVATE KEY-----, CERTIFICATE), JWT-like tokens, high-entropy strings
 *   - values of server .env keys appearing in dist/ files
 *   - any *.map file in the publish directory
 *   pnpm security:scan-bundle [dist dir]   (runs after vite build in CI)
 * @standards SEC-10, SEC-14
 * @change openspec/changes/host-shell
 * STATUS: skeleton — no implementation yet.
 */
