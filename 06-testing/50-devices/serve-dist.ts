// @purpose Test helper: serve app-classroom/dist on a random local port with SPA fallback (device + e2e tests run against the real build).
// @exports serveDist, DistServer
// @standards CC-13
import { readFile } from "node:fs/promises";
import { createServer, request, type IncomingMessage, type ServerResponse } from "node:http";
import { extname, join, normalize, resolve } from "node:path";

const DIST = resolve(import.meta.dirname, "../../05-source/frontend/app-classroom/dist");
const TYPES = new Map([[".html", "text/html; charset=utf-8"], [".js", "text/javascript"], [".css", "text/css"],
  [".woff2", "font/woff2"], [".webp", "image/webp"], [".svg", "image/svg+xml"], [".png", "image/png"], [".ico", "image/x-icon"],
  [".json", "application/json"], [".webmanifest", "application/manifest+json"], [".txt", "text/plain"], [".jpg", "image/jpeg"]]);

/** Running static server. */
export interface DistServer { readonly url: string; close(): Promise<void> }

/** Chuyển /api/* tới máy chủ API thật (luồng SSE chảy thẳng qua). */
function proxy(target: string, req: IncomingMessage, res: ServerResponse): void {
  const up = request(target + (req.url ?? "/"), { method: req.method, headers: req.headers }, (r) => { res.writeHead(r.statusCode ?? 502, r.headers); r.pipe(res); });
  up.on("error", () => { if (!res.headersSent) res.writeHead(502); res.end(); });
  res.on("close", () => { up.destroy(); }); // trình duyệt đóng → huỷ luồng lên API (SSE không treo)
  req.pipe(up);
}

/** Học viên giả mặc định: muốn học thì cần đăng nhập (add-launch-access) — test cần KHÁCH thì `guest: true` hoặc tự giả lập /api/learner/profile (page.route được ưu tiên). */
/** Hồ sơ học viên thử (đã chọn trình độ → không bị hỏi trình độ ở cổng học). */
export const TEST_PROFILE = { displayName: "Học Viên Thử", hskLevel: "1", persona: "worker", goal: "talk", dailyMinutes: 15, hideName: false };
const TEST_LEARNER = JSON.stringify({ googleName: "Học Viên Thử", googleImage: null, googleLinked: true, profile: TEST_PROFILE });

/** Serve the built app; unknown paths (and extension-less routes) get index.html. Requires `pnpm build` first. `api` (optional) = base URL that /api/* is proxied to; `guest` = no signed-in learner. */
export async function serveDist(opts: { readonly api?: () => string; readonly guest?: boolean } = {}): Promise<DistServer> {
  const server = createServer((req, res) => {
    if (opts.api && (req.url ?? "").startsWith("/api/")) { proxy(opts.api(), req, res); return; }
    if (req.url === "/api/learner/profile") {
      if (opts.guest) res.writeHead(401, { "content-type": "application/json" }).end(JSON.stringify({ errorKey: "error.auth.required", correlationId: "test" }));
      else res.writeHead(200, { "content-type": "application/json" }).end(TEST_LEARNER);
      return;
    }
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
