/**
 * @file 05-source/backend/server/src/core/app/build-app.ts
 * @purpose Tạo Fastify: id tương quan, logger che S1, header bảo mật, CORS, kiểm Origin, giới hạn tần suất, đăng nhập, rồi các module; bộ xử lý lỗi duy nhất (không lộ SQL)
 * @exports BuildOptions, buildApp
 * @reuses core/* plugins, core/http/error-map, core/app/register-modules
 * @standards CC-04, CC-08, SEC-01, SEC-11, SEC-23, SQL-08
 * @change openspec/changes/server-core
 */
import Fastify, { type FastifyError, type FastifyInstance } from "fastify";
import type { ServerConfig } from "../config/load-config";
import { authPlugin } from "../auth/auth-plugin";
import { authRoutes } from "../auth/auth-routes";
import { errorBody } from "../http/error-body";
import { mapDbError } from "../http/error-map";
import { HttpError } from "../http/http-error";
import { loggerOptions } from "../observability/logger";
import { correlationIdPlugin, genCorrelationId } from "../security/correlation-id";
import { corsPlugin } from "../security/cors";
import { csrfOriginCheck } from "../security/csrf-origin-check";
import { SEPAY_WEBHOOK_PATH, webhookKeyGate } from "../billing/webhook-key";
import { rateLimitPlugin } from "../security/rate-limit";
import { securityHeadersPlugin } from "../security/security-headers";
import type { AppDeps } from "./app-deps";
import { registerModules } from "./register-modules";
import { remoteEventsRoute } from "../remote/events-route";
import { createRoomStore } from "../remote/room-store";

/** Tuỳ chọn dựng app (logger=false trong test). */
export interface BuildOptions { readonly logger?: false }

const BODY_LIMIT = 524_288; // 512 KiB: 500 sự kiện × ~1 KB còn dư
const CLIENT_ERROR_MIN = 400;
const CLIENT_ERROR_MAX = 499;
const TOO_MANY = 429;
const SERVER_ERROR = 500;
const NOT_FOUND = 404;

/** Bộ xử lý lỗi duy nhất: lỗi CSDL → mã ổn định; lỗi khác → error.internal; log bản đã che kèm cùng id. */
function onError(err: FastifyError, req: { readonly id: string; readonly log: FastifyInstance["log"] }): { status: number; body: ReturnType<typeof errorBody> } {
  if (err instanceof HttpError) return { status: err.status, body: errorBody(err.errorKey, req.id) };
  const status = err.statusCode ?? 0;
  if (status >= CLIENT_ERROR_MIN && status <= CLIENT_ERROR_MAX) return { status, body: errorBody(status === TOO_MANY ? "error.rateLimited" : "error.validation", req.id) };
  const mapped = mapDbError(err);
  if (mapped.status >= SERVER_ERROR) req.log.error({ err }, "request failed"); else req.log.info({ code: err.code }, "request rejected by database");
  return { status: mapped.status, body: errorBody(mapped.errorKey, req.id) };
}

/** Dựng ứng dụng (chưa listen). */
export async function buildApp(config: ServerConfig, given: AppDeps, opts: BuildOptions = {}): Promise<FastifyInstance> {
  const deps: AppDeps = given.remote ? given : { ...given, remote: createRoomStore() }; // phòng điện thoại ↔ máy chiếu (một máy chủ)
  const app = Fastify({
    logger: loggerOptions(opts.logger ?? config.logLevel),
    genReqId: genCorrelationId,
    bodyLimit: BODY_LIMIT,
    trustProxy: config.trustProxy === 0 ? false : (_addr: string, hop: number) => hop < config.trustProxy, // chỉ tin đúng số tầng proxy đã khai
  });
  app.setErrorHandler(async (err: FastifyError, req, reply) => {
    const r = onError(err, req);
    return reply.code(r.status).send(r.body);
  });
  app.setNotFoundHandler(async (req, reply) => reply.code(NOT_FOUND).send(errorBody("error.notFound", req.id)));
  await app.register(correlationIdPlugin);
  await app.register(securityHeadersPlugin);
  await app.register(corsPlugin, { origins: config.allowedOrigins });
  await app.register(csrfOriginCheck, { origins: config.allowedOrigins, exempt: [SEPAY_WEBHOOK_PATH] }); // webhook: không cookie, kiểm khoá ở dưới
  await app.register(webhookKeyGate, { key: deps.billing?.webhookKey ?? null });
  await app.register(rateLimitPlugin);
  await app.register(authPlugin, { resolve: deps.auth });
  if (deps.authApi) await app.register(authRoutes, deps.authApi);
  if (deps.remote) await app.register(remoteEventsRoute, { store: deps.remote });
  registerModules(app, deps);
  return app;
}
