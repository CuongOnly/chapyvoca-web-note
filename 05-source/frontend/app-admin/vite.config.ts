/**
 * @file 05-source/frontend/app-admin/vite.config.ts
 * @purpose Build riêng của console quản trị dưới /admin/: CSP chặt (meta), không sourcemap trong dist, chỉ env VITE_PUBLIC_*; dev proxy /api → server 8787
 * @exports default (Vite config)
 * @reuses @vitejs/plugin-react
 * @standards SEC-10, SEC-14, SEC-20, ADR-0013 §5 (app tách biệt, CSP + ngân sách riêng)
 * @change openspec/changes/add-admin-console
 */
import react from "@vitejs/plugin-react";
import { defineConfig, type Plugin } from "vite";

const CSP = ["default-src 'self'", "script-src 'self'", "style-src 'self'", "img-src 'self' data:", "font-src 'self'",
  "connect-src 'self'", "object-src 'none'", "base-uri 'self'", "form-action 'self'"].join("; ");

/** Gắn CSP vào bản build (dev cần script inline cho HMR). */
function cspMeta(): Plugin {
  return { name: "chapy-admin-csp", apply: "build", transformIndexHtml: (html) => html.replace("<head>", `<head>\n<meta http-equiv="Content-Security-Policy" content="${CSP}">`) };
}

export default defineConfig({
  base: "/admin/",
  envPrefix: "VITE_PUBLIC_",
  plugins: [react(), cspMeta()],
  build: { sourcemap: false, target: "es2022" },
  server: { port: 5174, proxy: { "/api": "http://127.0.0.1:8787" } },
});
