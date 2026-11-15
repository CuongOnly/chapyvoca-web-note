/**
 * @file 05-source/frontend/app-classroom/vite.config.ts
 * @purpose Vite + React build of the classroom app; strict CSP meta in production; hidden source maps; only VITE_PUBLIC_* env; PWA precache (prompt update)
 * @exports default (Vite config)
 * @reuses -
 * @standards SEC-10 (envPrefix VITE_PUBLIC_), SEC-14 (hidden maps moved out of dist), SEC-20 (strict CSP, ADR-0011)
 * @change openspec/changes/pwa-offline
 */
import { mkdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import react from "@vitejs/plugin-react";
import { defineConfig, type Plugin } from "vite";
import { VitePWA } from "vite-plugin-pwa";

/** Strict CSP for the built app (frame-ancestors/HSTS are HTTP headers set by the host, see 07-deployment). */
const CSP = [
  "default-src 'self'", "script-src 'self'", "style-src 'self'", "img-src 'self' data: https://*.googleusercontent.com", "font-src 'self'",
  "connect-src 'self'", "manifest-src 'self'", "worker-src 'self'", "object-src 'none'", "base-uri 'self'", "form-action 'self'",
].join("; ");

/** Injects the CSP meta only into the production build (Vite dev needs inline scripts for HMR). */
function cspMeta(): Plugin {
  return {
    name: "classplay-csp-meta",
    apply: "build",
    transformIndexHtml: (html) => html.replace("<head>", `<head>\n<meta http-equiv="Content-Security-Policy" content="${CSP}">`),
  };
}

/** SEC-14: keep hidden source maps OUT of dist (publish dir) — written to dist-sourcemaps/ for error tracking only. */
function moveSourceMaps(): Plugin {
  const maps = new Map<string, string>();
  return {
    name: "classplay-move-sourcemaps",
    apply: "build",
    generateBundle(_options, bundle) {
      for (const [name, item] of Object.entries(bundle)) {
        if (!name.endsWith(".map") || item.type !== "asset") continue;
        maps.set(name, typeof item.source === "string" ? item.source : new TextDecoder().decode(item.source));
        Reflect.deleteProperty(bundle, name);
      }
    },
    closeBundle() {
      for (const [name, source] of maps) {
        const out = join(import.meta.dirname, "dist-sourcemaps", name);
        mkdirSync(join(out, ".."), { recursive: true });
        writeFileSync(out, source);
      }
    },
  };
}

/** PWA offline-first (ADR 1): precache toàn bộ bản build; cập nhật theo lời nhắc, không tự tải lại giữa tiết (UX-01). */
function offline() {
  return VitePWA({
    registerType: "prompt",
    injectRegister: false, // đăng ký nạp lười trong app/pwa.ts (workbox-window không vào entry)
    manifest: false, // giữ public/manifest.webmanifest (change brand-chapyvoca)
    workbox: {
      globPatterns: ["**/*.{js,css,html,woff2,webp,png,ico,webmanifest}"],
      navigateFallback: "/index.html",
      navigateFallbackDenylist: [/^\/api\//],
      cleanupOutdatedCaches: true,
      // gói nội dung tiếng Trung: không precache (~14 MB) — lưu khi mở lần đầu (học offline), làm mới ngầm khi có mạng (ADR-0015)
      runtimeCaching: [{ urlPattern: ({ url, sameOrigin }) => sameOrigin && url.pathname.startsWith("/packs/zh/"), handler: "StaleWhileRevalidate", options: { cacheName: "zh-packs", cacheableResponse: { statuses: [200] }, expiration: { maxEntries: 160, maxAgeSeconds: 2_592_000 } } }],
      sourcemap: false, // SEC-14: không source map trong thư mục phát hành
    },
  });
}

export default defineConfig({
  plugins: [react(), cspMeta(), moveSourceMaps(), offline()],
  envPrefix: "VITE_PUBLIC_",
  ssr: { noExternal: true }, // build-time prerender bundles React as ESM (react-dom/static is CJS in Node)
  build: {
    sourcemap: "hidden", target: "es2022", assetsInlineLimit: 0,
    // từ điển pinyin (ADR-0016) thành chunk riêng "pinyin-*": chỉ tải ở màn luyện nói, đo ngân sách riêng như KaTeX
    rolldownOptions: { output: { codeSplitting: { includeDependenciesRecursively: false, groups: [
      { name: "pinyin", test: /node_modules.+pinyin-pro/ },
      // Góc học tập / khu trò chơi tiếng Trung: ngân sách riêng (PERFORMANCE §3, ADR-0015)
      { name: "zone-arcade", test: /src.(features.zh-arcade.(?!arcade-logic)|routes.arcade)./ }, // arcade-logic (thuần) dùng chung với Học theo nghề → không đưa vào nhóm (tránh chunk vòng)
      { name: "zone-practice", test: /src.routes.practice.|schemas.src.zh.practice-settings/ }, // Luyện dịch: chunk riêng — trang chủ (tải tĩnh zone-learn vì daily-deck) không tải kèm
      { name: "zone-learn", test: /src.(routes.(learn|review|schedule|account|league|careers|support).|routes.home.daily-deck|routes.shared.(glossed|speak-check|listen|selection-gloss|selection-model|motion-primitives|zone-t)|app.(zh-words|xp-sync))/ }, // + trang cá nhân học viên & Bento deck (ADR-0017)
    ] } } },
  },
  server: { port: 5173, strictPort: true, proxy: { "/api": "http://127.0.0.1:8787" } }, // dev: API chạy riêng (pnpm server:start)
  preview: { port: 4173, strictPort: true },
});
