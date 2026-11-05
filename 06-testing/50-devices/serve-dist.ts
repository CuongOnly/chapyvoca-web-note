// @purpose Test helper: serve app-classroom/dist on a random local port with SPA fallback (device + e2e tests run against the real build).
// @exports serveDist, DistServer
// @standards CC-13
import { readFile } from "node:fs/promises";
import { createServer } from "node:http";
import { extname, join, normalize, resolve } from "node:path";

const DIST = resolve(import.meta.dirname, "../../05-source/frontend/app-classroom/dist");
const TYPES = new Map([[".html", "text/html; charset=utf-8"], [".js", "text/javascript"], [".css", "text/css"],
  [".woff2", "font/woff2"], [".webp", "image/webp"], [".png", "image/png"], [".ico", "image/x-icon"],
  [".json", "application/json"], [".webmanifest", "application/manifest+json"], [".txt", "text/plain"], [".jpg", "image/jpeg"]]);

/** Running static server. */
export interface DistServer { readonly url: string; close(): Promise<void> }

/** Serve the built app; unknown paths (and extension-less routes) get index.html. Requires `pnpm build` first. */
export async function serveDist(): Promise<DistServer> {
  const server = createServer((req, res) => {
    const path = normalize(decodeURIComponent((req.url ?? "/").split("?")[0] ?? "/")).replace(/^([\\/]\.\.)+/, "");
    const file = join(DIST, extname(path) ? path : "index.html");
    readFile(file.startsWith(DIST) ? file : join(DIST, "index.html"))
      .then((body) => {
        res.writeHead(200, { "content-type": TYPES.get(extname(file)) ?? "application/octet-stream" });
        res.end(body);
      })
      .catch(() => {
        res.writeHead(404);
        res.end();
      });
  });
  await new Promise<void>((ok) => server.listen(0, "127.0.0.1", ok));
  const address = server.address();
  const port = typeof address === "object" && address ? address.port : 0;
  return {
    url: `http://127.0.0.1:${String(port)}`,
    close: () => new Promise<void>((ok) => server.close(() => { ok(); })),
  };
}
