## Design
- `vite.config.ts`: `VitePWA({ registerType: "prompt", injectRegister: false, manifest: false, workbox: { globPatterns: js/css/html/woff2/webp/png/ico/webmanifest, navigateFallback: "/index.html", navigateFallbackDenylist: [/^\/api\//], cleanupOutdatedCaches: true } })` — keep public/manifest.webmanifest (brand change).
- `src/app/pwa.ts`: `startPwa()` → `registerSW` from `virtual:pwa-register`; tiny store `{ offlineReady, needRefresh, update() }` for useSyncExternalStore. Imported dynamically from main.tsx in production only.
- `src/routes/shared/update-chip.tsx`: chip in the classroom bar ("Dùng được khi mất mạng ✓" once; "Có bản mới — Cập nhật" button).
- Reuse: existing CSP already has worker-src 'self'; serve-dist serves sw.js as JS.
- Budget: entry unchanged (registration is a lazy chunk); precache ≈ 1.4 MB.
