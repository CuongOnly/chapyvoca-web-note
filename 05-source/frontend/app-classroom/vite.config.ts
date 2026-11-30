/**
 * @file 05-source/frontend/app-classroom/vite.config.ts
 * @purpose Vite + React build of the classroom app; strict CSP meta in production; hidden source maps; only VITE_PUBLIC_* env; PWA precache (prompt update)
 * @exports default (Vite config)
 * @reuses -
 * @standards SEC-10 (envPrefix VITE_PUBLIC_), SEC-14 (hidden maps moved out of dist), SEC-20 (strict CSP, ADR-0011)
 * @change openspec/changes/pwa-offline
 */
import { existsSync, mkdirSync, readdirSync, rmSync, writeFileSync } from "node:fs";
import { join, resolve } from "node:path";
import react from "@vitejs/plugin-react";
import { defineConfig, loadEnv, type Plugin } from "vite";
import { VitePWA } from "vite-plugin-pwa";
import { isLockedFile } from "../../shared/domain/src/zh/pack-gate";

/** Strict CSP for the built app (frame-ancestors/HSTS are HTTP headers set by the host, see 07-deployment). */
const CSP = [
  "default-src 'self'", "script-src 'self' https://accounts.google.com/gsi/client", "style-src 'self'", "img-src 'self' data: blob: https://*.googleusercontent.com https://vietqr.app", "font-src 'self'",
  "connect-src 'self' https://www.googleapis.com", "frame-src https://accounts.google.com", "manifest-src 'self'", "worker-src 'self'", "object-src 'none'", "base-uri 'self'", "form-action 'self'",
].join("; ");

/** Mã OAuth client cho sao lưu Drive (biến môi trường build hoặc .env ở gốc repo): ưu tiên VITE_PUBLIC_GOOGLE_CLIENT_ID, không hợp lệ thì dùng GOOGLE_CLIENT_ID (client đăng nhập Google — mã client là công khai, KHÔNG phải secret). Chỉ nhận dạng *.apps.googleusercontent.com — giá trị khác (vd. API key, client secret) KHÔNG bao giờ vào bản build. */
function driveClientId(): string {
  const root = resolve(import.meta.dirname, "../../..");
  const valid = (v: string | undefined): string => { const s = (v ?? "").trim(); return /^[\w.-]+\.apps\.googleusercontent\.com$/u.test(s) ? s : ""; };
  const pick = (k: string): string => valid(process.env[k]) || valid(loadEnv("production", root, k)[k]);
  return pick("VITE_PUBLIC_GOOGLE_CLIENT_ID") || pick("GOOGLE_CLIENT_ID");
}

/** Injects the CSP meta only into the production build (Vite dev needs inline scripts for HMR). */
function cspMeta(): Plugin {
  return {
    name: "classplay-csp-meta",
    apply: "build",
    transformIndexHtml: (html) => html.replace("<head>", `<head>\n<meta http-equiv="Content-Security-Policy" content="${CSP}">`),
  };
}

/** SEC-14: keep hidden source maps OUT of dist (publish dir) — written to dist-sourcemaps/ for error tracking only. */
/** Gói tiếng Trung HSK 3+ không lên hosting tĩnh: chỉ máy chủ phục vụ (đủ gói khi đã mở khoá, bản xem trước khi chưa — add-paywall). */
function dropLockedPacks(): Plugin {
  let outDir = "";
  return {
    name: "classplay-drop-locked-packs",
    apply: "build",
    configResolved(c) { outDir = c.build.ssr ? "" : resolve(c.root, c.build.outDir); },
    closeBundle() {
      const dir = outDir && join(outDir, "packs", "zh");
      if (!dir || !existsSync(dir)) return;
      for (const f of readdirSync(dir)) if (isLockedFile(f)) rmSync(join(dir, f));
    },
  };
}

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
      navigateFallbackDenylist: [/^\/api\//, /^\/admin(\/|$)/],
      cleanupOutdatedCaches: true,
      // gói nội dung tiếng Trung: không precache (~14 MB) — lưu khi mở lần đầu (học offline), làm mới ngầm khi có mạng (ADR-0015)
      runtimeCaching: [{ urlPattern: ({ url, sameOrigin }) => sameOrigin && url.pathname.startsWith("/packs/zh/"), handler: "StaleWhileRevalidate", options: { cacheName: "zh-packs", cacheableResponse: { statuses: [200] }, expiration: { maxEntries: 200, maxAgeSeconds: 2_592_000 } } }],
      sourcemap: false, // SEC-14: không source map trong thư mục phát hành
    },
  });
}

export default defineConfig({
  plugins: [react(), cspMeta(), moveSourceMaps(), dropLockedPacks(), offline()],
  envPrefix: "VITE_PUBLIC_",
  define: {
    "import.meta.env.VITE_PUBLIC_DRIVE_CLIENT_ID": JSON.stringify(driveClientId()), // ADR-0020 §5: chỉ mã OAuth client hợp lệ vào bản build
    __APP_BUILD__: JSON.stringify(process.env["VERCEL_GIT_COMMIT_SHA"] ?? new Date().toISOString()), // fix-app-update: bản build đổi → dọn bộ đệm trên máy người dùng
  },
  ssr: { noExternal: true }, // build-time prerender bundles React as ESM (react-dom/static is CJS in Node)
  build: {
    sourcemap: "hidden", target: "es2022", assetsInlineLimit: 0,
    // từ điển pinyin (ADR-0016) thành chunk riêng "pinyin-*": chỉ tải ở màn luyện nói, đo ngân sách riêng như KaTeX
    rolldownOptions: { output: { codeSplitting: { includeDependenciesRecursively: false, groups: [
      { name: "pinyin", test: /node_modules.+pinyin-pro/ },
      // Góc học tập / khu trò chơi tiếng Trung: ngân sách riêng (PERFORMANCE §3, ADR-0015)
      { name: "zone-arcade", test: /src.(features.zh-arcade.(?!arcade-logic)|routes.arcade)./ }, // arcade-logic (thuần) dùng chung với Học theo nghề → không đưa vào nhóm (tránh chunk vòng)
      { name: "zone-fx", test: /engine-kit.src.fx./ }, // pháo giấy dùng chung (trò chơi + chúc mừng) — chunk nhỏ riêng, trò chơi không kéo theo cả gói hiệu ứng
      { name: "zone-delight", test: /src.features.delight./ }, // con trỏ sinh động, Chapy chạy quanh trang, pháo chúc mừng — nạp lười sau khi trang rảnh (add-delight-effects)
      { name: "zone-drive", test: /src.features.drive-backup./ }, // sao lưu ảnh lên Drive (ADR-0020 §5): chỉ tải ở bảng thiết lập
      { name: "zone-seo", test: /src.(app.seo.ts|routes.home.i18n.vi.json)/ }, // dữ liệu SEO từng trang (add-seo-admin): nạp lười, không cộng vào shell
      { name: "zone-checkout", test: /src.routes.checkout./ }, // Mua gói + thẻ quyền dùng (add-paywall): chunk riêng, không cộng vào shell
      { name: "zone-practice", test: /src.routes.practice.|schemas.src.zh.practice-settings/ }, // Luyện dịch: chunk riêng — trang chủ (tải tĩnh zone-learn vì daily-deck) không tải kèm
      // Hợp đồng + lời gọi API CHỈ các khu dùng (mua gói, tặng cỏ, đánh giá, Học theo nghề, thi đua, hỏi đáp) — nằm cạnh khu, không cộng vào shell (add-launch-access)
      { name: "zone-api", test: /(api-client.src.endpoints|schemas.src.api).(billing.|learner.(get-my-league|keep-level|get-support-thread|ask-chapy|request-human|rate-support-message|send-support-message)|public.(get-league|get-careers?|submit-rating|get-zh-pack-edits))|schemas.src.zh.(career-pack|support|league|zh-pack-edit)\.schema/ },
      { name: "zone-learn", test: /src.(routes.(learn|roadmap|review|schedule|account|league|careers|support).|routes.home.(daily-deck|home-about|i18n.)|routes.shared.(keep-levels|glossed|speak-check|listen|selection-gloss|selection-model|motion-primitives|zone-t|pack-unlock|lock-banner|lock-i18n|level-gate|zh-store|pack-edits)|app.(zh-words|xp-sync|progress-sync|progress-merge|api-zone))|shared.domain.src.zh.pack-gate|frontend.content.src.zh.(load-pack|fetch-pack|lexicon-client|speech|speech-check|align-pinyin|pinyin-of|phrase-tokens)/ }, // + trang cá nhân học viên & Bento deck (ADR-0017) + khoá HSK 3+ (add-paywall)
    ] } } },
  },
  server: { port: 5173, strictPort: false, proxy: { "/api": "http://127.0.0.1:8787" } }, // dev: API chạy riêng (pnpm server:start)
  preview: { port: 4173, strictPort: true },
});
