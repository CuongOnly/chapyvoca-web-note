/**
 * @file 05-source/frontend/app-classroom/vite.config.ts
 * @purpose Vite + React build of the classroom app; strict CSP meta in production; hidden source maps; only VITE_PUBLIC_* env
 * @exports default (Vite config)
 * @reuses -
 * @standards SEC-10 (envPrefix VITE_PUBLIC_), SEC-14 (hidden maps moved out of dist), SEC-20 (strict CSP, ADR-0011)
 * @change openspec/changes/host-shell
 */
import { mkdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import react from "@vitejs/plugin-react";
import { defineConfig, type Plugin } from "vite";

/** Strict CSP for the built app (frame-ancestors/HSTS are HTTP headers set by the host, see 07-deployment). */
const CSP = [
  "default-src 'self'", "script-src 'self'", "style-src 'self'", "img-src 'self' data:", "font-src 'self'",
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

export default defineConfig({
  plugins: [react(), cspMeta(), moveSourceMaps()],
  envPrefix: "VITE_PUBLIC_",
  ssr: { noExternal: true }, // build-time prerender bundles React as ESM (react-dom/static is CJS in Node)
  build: { sourcemap: "hidden", target: "es2022", assetsInlineLimit: 0 },
  server: { port: 5173, strictPort: true },
  preview: { port: 4173, strictPort: true },
});
