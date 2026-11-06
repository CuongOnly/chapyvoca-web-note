/**
 * @file 05-source/backend/server/vite.config.ts
 * @purpose Đóng gói server thành dist/main.js + dist/bootstrap-admin.js (SSR build, Node 24); thư viện npm để ngoài gói, gói workspace được gộp vào
 * @exports default
 * @reuses vite
 * @standards CC-04, SEC-11 (không nhúng env lúc build)
 * @change openspec/changes/server-core
 */
import { defineConfig } from "vite";

export default defineConfig({
  build: {
    ssr: true,
    outDir: "dist",
    target: "node24",
    sourcemap: false,
    emptyOutDir: true,
    rolldownOptions: { input: { main: "src/main.ts", "bootstrap-admin": "src/cli/bootstrap-admin.ts" }, output: { entryFileNames: "[name].js" } },
  },
  ssr: { noExternal: [/^@classplay\//] },
});
