/**
 * @file 05-source/backend/server/src/core/remote/events-route.ts
 * @purpose GET /api/remote/rooms/:code/events — luồng Server-Sent Events cho máy chiếu hoặc điện thoại (khoá trong header x-remote-key, không trong URL); nhịp giữ kết nối 25 s; gỡ người nghe khi đóng
 * @exports remoteEventsRoute
 * @reuses fastify-plugin, core/remote/room-store, core/http/error-body
 * @standards SEC-01 (không khoá trong URL/log), SEC-21, rule 4 (dọn timer + listener khi đóng)
 * @change openspec/changes/phone-remote
 */
import { REMOTE_CODE } from "@classplay/schemas";
import type { FastifyInstance, FastifyReply, FastifyRequest } from "fastify";
import fp from "fastify-plugin";
import { errorBody } from "../http/error-body";
import { RATE_LIMITS } from "../security/rate-limit";
import type { RemoteEvent, RoomStore } from "./room-store";

const HEARTBEAT_MS = 25_000;
const NOT_FOUND = 404;
const UNAVAILABLE = 503;
const OK = 200;
const KEY = /^[A-Za-z0-9_-]{43}$/;

/** Một sự kiện SSE (JSON một dòng). */
const frame = (e: RemoteEvent): string => "event: " + e.type + "\ndata: " + JSON.stringify(e.data ?? null) + "\n\n";

/** Mở luồng cho một khoá hợp lệ. */
function stream(store: RoomStore, req: FastifyRequest, reply: FastifyReply): FastifyReply | undefined {
  const params: unknown = req.params;
  const code = typeof params === "object" && params !== null && "code" in params && typeof params.code === "string" ? params.code : "";
  const key = req.headers["x-remote-key"];
  if (!REMOTE_CODE.test(code) || typeof key !== "string" || !KEY.test(key)) return reply.code(NOT_FOUND).send(errorBody("error.notFound", req.id));
  const res = reply.raw;
  const unsub = store.listen(code, key, Date.now(), (e) => { if (res.writableEnded) return; res.write(frame(e)); if (e.type === "closed" || e.type === "rejected") res.end(); });
  if (unsub === "busy") return reply.code(UNAVAILABLE).send(errorBody("error.unavailable", req.id));
  if (typeof unsub === "string") return reply.code(NOT_FOUND).send(errorBody("error.notFound", req.id));
  reply.hijack();
  res.writeHead(OK, { "content-type": "text/event-stream; charset=utf-8", "cache-control": "no-store", connection: "keep-alive", "x-accel-buffering": "no", "x-content-type-options": "nosniff" });
  res.write(": ok\n\n");
  const beat = setInterval(() => { if (!res.writableEnded) res.write(": ping\n\n"); }, HEARTBEAT_MS);
  req.raw.on("close", () => { clearInterval(beat); unsub(); });
  return undefined;
}

/** Plugin: route SSE của phone-remote. */
export const remoteEventsRoute = fp((app: FastifyInstance, opts: { readonly store: RoomStore }, done: () => void) => {
  app.route({ method: "GET", url: "/api/remote/rooms/:code/events", config: { rateLimit: RATE_LIMITS.default }, handler: (req, reply) => stream(opts.store, req, reply) });
  done();
}, { name: "remote-events" });
